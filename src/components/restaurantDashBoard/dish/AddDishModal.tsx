//@ts-nocheck

import { useState, useEffect } from 'react';
import { Modal } from 'antd';
import { motion } from 'framer-motion';
import { AlertCircle, PlusCircle, Trash2, Upload } from 'lucide-react';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import { Dish } from '../../../types/dish';
import { useDishStore } from '../../../store/useDishStore';
import { Category } from '../../../types/categories';
import useAuthStore from '../../../store/authStore';
import { useCategoryStore } from '../../../store/useCategoryStore';

interface AddDishModalProps {
  isOpen: boolean;
  onClose: () => void;
  dish?: Dish;
}

export const AddDishModal = ({ isOpen, dish, onClose }: AddDishModalProps) => {
  const [formData, setFormData] = useState({
    name: dish?.name || '',
    description: dish?.description || '',
    price: dish?.price?.toString() || '',
    multiPrice: dish?.multiPrice?.map((s) => ({ name: s.name, price: s.price.toString() })) || [],
    categoryId: dish?.categoryId || '',
    preparationTime: dish?.preparationTime?.toString() || '',
    ingredients: dish?.ingredients || [],
  });
  const [pricingType, setPricingType] = useState<'single' | 'multiple'>(
    dish?.multiPrice && dish.multiPrice.length > 0 ? 'multiple' : 'single'
  );
  const [customizations, setCustomizations] = useState<CustomizationOption[]>(dish?.customizationOptions || []);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(dish?.imageUrl || null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCustomization, setNewCustomization] = useState({ name: '', options: '', isRequired: false });
  const [isUpdating, setIsUpdating] = useState(!!dish);
  const [selectedDishId, setSelectedDishId] = useState<string | null>(dish?.id || null);
  const { categories } = useCategoryStore();
  const { dishes, setDishes, createDish,updateDish } = useDishStore();
  const [dishOptions, setDishOptions] = useState<{ value: string; label: string }[]>([]);
  const [ingredientOptions, setIngredientOptions] = useState<{ value: string; label: string }[]>(
    dish?.ingredients?.map((ing) => ({ value: ing, label: ing })) || []
  );

 

  interface CustomizationOption {
    id: string;
    name: string;
    options: { id: string; name: string; price?: number }[];
    isRequired: boolean;
  }

  interface ValidationErrors {
    name?: string;
    description?: string;
    price?: string;
    multiPrice?: string | { [index: number]: { name?: string; price?: string } };
    categoryId?: string;
    preparationTime?: string;
    pricing?: string;
    ingredients?: string;
  }

  useEffect(() => {
    if (isOpen) {
      if (dish) {
        setFormData({
          name: dish.name,
          description: dish.description,
          price: dish.multiPrice && dish.multiPrice.length > 0 ? '' : dish.price?.toString() || '',
          multiPrice: dish.multiPrice?.map((s) => ({ name: s.name, price: s.price.toString() })) || [],
          categoryId: dish.categoryId,
          preparationTime: dish.preparationTime?.toString() || '',
          ingredients: dish.ingredients || [],
        });
        setPricingType(dish.multiPrice && dish.multiPrice.length > 0 ? 'multiple' : 'single');
        setSelectedDishId(dish.id);
        setIsUpdating(true);
        setCustomizations(dish.customizationOptions || []);
        setImagePreview(dish.imageUrl || null);
        setIngredientOptions(dish.ingredients?.map((ing) => ({ value: ing, label: ing })) || []);
      } else {
        resetForm();
      }
    }
  }, [isOpen, dish]);

  const handleChange = (field: keyof typeof formData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePricingTypeChange = (type: 'single' | 'multiple') => {
    setPricingType(type);
    setFormData((prev) => ({
      ...prev,
      price: type === 'single' ? prev.price || '' : '',
      multiPrice: type === 'multiple' ? prev.multiPrice.length > 0 ? prev.multiPrice : [{ name: '', price: '' }] : [],
    }));
    setErrors((prev) => ({ ...prev, price: undefined, multiPrice: undefined, pricing: undefined }));
  };

  const handlePriceChange = (value: string) => {
    setFormData((prev) => ({ ...prev, price: value }));
    if (errors.price || errors.pricing) {
      setErrors((prev) => ({ ...prev, price: undefined, pricing: undefined }));
    }
  };

  const handleMultiPriceChange = (index: number, field: 'name' | 'price', value: string) => {
    setFormData((prev) => {
      const updatedMultiPrice = [...prev.multiPrice];
      updatedMultiPrice[index] = { ...updatedMultiPrice[index], [field]: value };
      return { ...prev, multiPrice: updatedMultiPrice };
    });
    if (errors.multiPrice && typeof errors.multiPrice !== 'string') {
      setErrors((prev) => ({
        ...prev,
        multiPrice: {
          ...prev.multiPrice,
          [index]: {
            ...prev.multiPrice[index],
            [field]: undefined,
          },
        },
      }));
    }
  };

  const handleAddMultiPrice = () => {
    setFormData((prev) => ({
      ...prev,
      multiPrice: [...prev.multiPrice, { name: '', price: '' }],
    }));
  };

  const handleRemoveMultiPrice = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      multiPrice: prev.multiPrice.filter((_, i) => i !== index),
    }));
    if (errors.multiPrice && typeof errors.multiPrice !== 'string') {
      setErrors((prev) => ({
        ...prev,
        multiPrice: Object.fromEntries(
          Object.entries(prev.multiPrice).filter(([key]) => +key !== index)
        ),
      }));
    }
  };

  const handleAddCustomization = () => {
    if (!newCustomization.name || !newCustomization.options) {
      return;
    }
    const options = newCustomization.options
      .split(',')
      .map((v) => ({ id: Math.random().toString(36).slice(2), name: v.trim(), price: 0 }));
    setCustomizations([
      ...customizations,
      {
        id: Math.random().toString(36).slice(2),
        name: newCustomization.name,
        options,
        isRequired: newCustomization.isRequired,
      },
    ]);
    setNewCustomization({ name: '', options: '', isRequired: false });
  };

  const handleRemoveCustomization = (index: number) => {
    setCustomizations(customizations.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors: ValidationErrors = {};

    if (!formData.name) newErrors.name = 'Le nom du plat est requis';
    if (!formData.description) newErrors.description = 'La description est requise';
    if (!formData.categoryId) newErrors.categoryId = 'La catégorie est requise';
    if (!formData.ingredients || formData.ingredients.length === 0) {
      newErrors.ingredients = 'Au moins un ingrédient est requis';
    }

    if (pricingType === 'single') {
      if (!formData.price || isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
        newErrors.price = 'Le prix doit être un nombre positif';
      }
    } else {
      if (!formData.multiPrice || formData.multiPrice.length === 0) {
        newErrors.pricing = 'Au moins une taille avec un prix est requise';
      } else {
        const multiPriceErrors: { [index: number]: { name?: string; price?: string } } = {};
        formData.multiPrice.forEach((size, index) => {
          if (!size.name) multiPriceErrors[index] = { ...multiPriceErrors[index], name: 'Le nom de la taille est requis' };
          if (!size.price || isNaN(parseFloat(size.price)) || parseFloat(size.price) <= 0) {
            multiPriceErrors[index] = { ...multiPriceErrors[index], price: 'Le prix doit être un nombre positif' };
          }
        });
        if (Object.keys(multiPriceErrors).length > 0) newErrors.multiPrice = multiPriceErrors;
      }
    }

    if (formData.preparationTime && (isNaN(parseFloat(formData.preparationTime)) || parseFloat(formData.preparationTime) < 0)) {
      newErrors.preparationTime = 'Le temps de préparation doit être un nombre positif';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const { user } = useAuthStore();



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const dishId = dish?.id || (isUpdating ? selectedDishId : Math.random().toString(36).slice(2));
      let imageUrl = dish?.imageUrl || '';

      if (image) {
        imageUrl = image; // Placeholder; replace with actual upload logic
      }
      const newDish = {
        id: dishId || '',
        name: formData.name,
        restaurantPosition: {
          lat: user?.restaurantPosition?.lat || 0,
          lng: user?.restaurantPosition?.lng || 0,
        },
        restaurantCity: user?.restaurantCity || '',
        restaurantId: user?.id || '',
        description: formData.description,
        price: pricingType === 'single' ? parseFloat(formData.price) : 0,
        multiPrice: pricingType === 'multiple' ? formData.multiPrice.map((size) => ({
          name: size.name,
          price: parseFloat(size.price),
        })) : [],
        imageUrl,
        categoryId: formData.categoryId,
        customizationOptions: customizations.length > 0 ? customizations : undefined,
        preparationTime: parseInt(formData.preparationTime) || undefined,
        restaurantName: user?.restaurantName || '',
        restaurantAddress: user?.restaurantAddress || '',
        restaurantPhoneNumber: user?.restaurantPhoneNumber || '',
        createdAt: dish?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        orderCount: dish?.orderCount || 0,
        isAvailable: dish?.isAvailable || true,
        ingredients: formData.ingredients,
      };
      if (dish || isUpdating) {
        const res = await updateDish(dish?.id ||"", newDish);
        setDishes(dishes.map((d) => (d.id === dishId ? newDish : d)));

      } else {
        await createDish(newDish);
        setDishes([...dishes, newDish]);
      }

      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      multiPrice: [],
      categoryId: '',
      preparationTime: '',
      ingredients: [],
    });
    setPricingType('single');
    setCustomizations([]);
    setImage(null);
    setImagePreview(null);
    if (imagePreview && imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setErrors({});
    setSelectedDishId(null);
    setNewCustomization({ name: '', options: '', isRequired: false });
    setIngredientOptions([]);
    setIsUpdating(false);
  };


useEffect(() => {
  return () => {
    // First check if imagePreview exists
    if (imagePreview) {
      // Then check if it's a string and starts with 'blob:'
      if (typeof imagePreview === 'string' && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    }
  };
}, [imagePreview]);

  const selectOptions = [
    { value: '', label: 'Sélectionner une catégorie' },
    ...categories.map((cat: Category) => ({
      value: cat.id,
      label: cat.name,
    })),
  ];

  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      border: state.isFocused
        ? '1px solid #ef4444'
        : errors[state.selectProps.name as keyof typeof errors]
        ? '1px solid #f87171'
        : '1px solid #d1d5db',
      borderRadius: '0.5rem',
      padding: '0.25rem 0.5rem',
      boxShadow: state.isFocused ? '0 0 0 2px #fecaca' : 'none',
      '&:hover': { borderColor: '#ef4444' },
      fontSize: '0.875rem',
      lineHeight: '1.25rem',
      backgroundColor: '#fff',
      minHeight: '38px',
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: '0.5rem',
      overflow: 'hidden',
      zIndex: 10,
      backgroundColor: '#fff',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#fef2f2' : state.isFocused ? '#fef2f2' : '#fff',
      color: state.isSelected ? '#dc2626' : '#374151',
      '&:hover': { backgroundColor: '#fef2f2' },
      fontSize: '0.875rem',
      padding: '8px 12px',
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: '#374151',
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: '#9ca3af',
    }),
  };

  const getInputClasses = (fieldName: keyof ValidationErrors) => {
    return `mt-1 w-full px-3 py-2 border ${
      errors[fieldName] ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-red-500'
    } rounded-lg focus:outline-none focus:ring-2 transition-colors`;
  };

  return (
    <Modal
      title={dish ? 'Modifier le plat' : 'Ajouter un plat'}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1200}
      style={{ maxHeight: '90vh', overflowY: 'auto' }}
      centered
    >
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
              <label className="block text-sm font-medium text-gray-700">
                Nom du plat <span className="text-red-500">*</span>
              </label>
              <CreatableSelect
                name="name"
                options={dishOptions}
                value={dishOptions.find((option) => option.value === formData.name) || { value: formData.name, label: formData.name }}
                onChange={(option) => handleChange('name', option ? option.value : '')}
                onCreateOption={(inputValue) => {
                  const newOption = { value: inputValue, label: inputValue };
                  setDishOptions((prev) => [...prev, newOption]);
                  handleChange('name', inputValue);
                }}
                styles={customStyles}
                placeholder="ex. Pizza Margherita"
                isClearable
                formatCreateLabel={(inputValue) => `Créer "${inputValue}"`}
                noOptionsMessage={() => 'Aucun plat trouvé. Tapez pour créer un nouveau.'}
                required
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.name}
                </p>
              )}
            </motion.div>

            <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
              <label className="block text-sm font-medium text-gray-700">
                Tarification <span className="text-red-500">*</span>
              </label>
              <div className="mt-1">
                <Select
                  options={[
                    { value: 'single', label: 'Prix unique' },
                    { value: 'multiple', label: 'Plusieurs tailles' },
                  ]}
                  value={{ value: pricingType, label: pricingType === 'single' ? 'Prix unique' : 'Plusieurs tailles' }}
                  onChange={(option) => handlePricingTypeChange(option?.value as 'single' | 'multiple')}
                  styles={customStyles}
                  className="w-48"
                />
              </div>
              {pricingType === 'single' ? (
                <div className="mt-2">
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    step="0.01"
                    className={getInputClasses('price')}
                    placeholder="ex. 5000"
                    required
                  />
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle size={14} className="mr-1" /> {errors.price}
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-2 space-y-2">
                  {formData.multiPrice.map((size, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={size.name}
                        onChange={(e) => handleMultiPriceChange(index, 'name', e.target.value)}
                        placeholder="ex. Petite"
                        className={getInputClasses('multiPrice')}
                      />
                      <input
                        type="number"
                        value={size.price}
                        onChange={(e) => handleMultiPriceChange(index, 'price', e.target.value)}
                        step="0.01"
                        placeholder="ex. 5000"
                        className={getInputClasses('multiPrice')}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveMultiPrice(index)}
                        className="text-red-500 hover:text-red-700"
                        disabled={formData.multiPrice.length === 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {errors.multiPrice && typeof errors.multiPrice !== 'string' && (
                    <div>
                      {Object.entries(errors.multiPrice).map(([index, sizeErrors]: [string, any]) => (
                        <div key={index} className="text-sm text-red-500 flex items-center">
                          <AlertCircle size={14} className="mr-1" />
                          {sizeErrors.name && <span>{sizeErrors.name} </span>}
                          {sizeErrors.price && <span>{sizeErrors.price}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {errors.pricing && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle size={14} className="mr-1" /> {errors.pricing}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleAddMultiPrice}
                    className="mt-2 flex items-center text-red-500 hover:text-red-700"
                  >
                    <PlusCircle size={16} className="mr-1" /> Ajouter une taille
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <label className="block text-sm font-medium text-gray-700">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className={getInputClasses('description')}
              rows={3}
              placeholder="ex. Poulet cuit lentement avec des herbes fraîches..."
              required
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500 flex items-center">
                <AlertCircle size={14} className="mr-1" /> {errors.description}
              </p>
            )}
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <label className="block text-sm font-medium text-gray-700">
              Ingrédients <span className="text-red-500">*</span>
            </label>
            <CreatableSelect
              name="ingredients"
              isMulti
              options={ingredientOptions}
              value={formData.ingredients.map((ing) => ({ value: ing, label: ing }))}
              onChange={(selected) => {
                const newIngredients = selected ? selected.map((opt) => opt.value) : [];
                handleChange('ingredients', newIngredients);
              }}
              onCreateOption={(inputValue) => {
                const newIngredient = inputValue.trim();
                if (newIngredient) {
                  const newOption = { value: newIngredient, label: newIngredient };
                  setIngredientOptions((prev) => [...prev, newOption]);
                  handleChange('ingredients', [...formData.ingredients, newIngredient]);
                }
              }}
              styles={customStyles}
              placeholder="ex. Tomate, Mozzarella (tapez pour ajouter)"
              formatCreateLabel={(inputValue) => `Ajouter "${inputValue}"`}
              noOptionsMessage={() => 'Tapez pour ajouter un nouvel ingrédient'}
              required
            />
            {errors.ingredients && (
              <p className="mt-1 text-sm text-red-500 flex items-center">
                <AlertCircle size={14} className="mr-1" /> {errors.ingredients}
              </p>
            )}
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <label className="block text-sm font-medium text-gray-700">
              Catégorie <span className="text-red-500">*</span>
            </label>
            <Select
              name="categoryId"
              options={selectOptions}
              value={selectOptions.find((option) => option.value === formData.categoryId)}
              onChange={(option) => handleChange('categoryId', option?.value || '')}
              styles={customStyles}
              placeholder="Rechercher une catégorie..."
              isSearchable={true}
              required
            />
            {errors.categoryId && (
              <p className="mt-1 text-sm text-red-500 flex items-center">
                <AlertCircle size={14} className="mr-1" /> {errors.categoryId}
              </p>
            )}
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <label className="block text-sm font-medium text-gray-700">Image du plat</label>
            <div className="mt-1 flex items-center space-x-4">
              {imagePreview && (
                <img src={imagePreview} alt="Aperçu" className="h-20 w-20 object-cover rounded-lg" />
              )}
              <label className="cursor-pointer flex items-center px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
                <Upload size={16} className="mr-2" />
                Choisir une image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImage(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <label className="block text-sm font-medium text-gray-700">Options de personnalisation</label>
            <div className="space-y-2 mt-1">
              {customizations.map((cust, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <span className="flex-1 text-sm">{cust.name}: {cust.options.map((o) => o.name).join(', ')}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomization(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newCustomization.name}
                  onChange={(e) => setNewCustomization((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="ex. Cuisson"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <input
                  type="text"
                  value={newCustomization.options}
                  onChange={(e) => setNewCustomization((prev) => ({ ...prev, options: e.target.value }))}
                  placeholder="ex. Saignant, À point (séparés par des virgules)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newCustomization.isRequired}
                    onChange={(e) => setNewCustomization((prev) => ({ ...prev, isRequired: e.target.checked }))}
                    className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  />
                  <span className="text-sm">Requis</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddCustomization}
                  className="p-2 text-red-500 hover:text-red-700"
                >
                  <PlusCircle size={16} />
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Temps de préparation (min)</label>
                <input
                  required
                  type="number"
                  value={formData.preparationTime}
                  onChange={(e) => handleChange('preparationTime', e.target.value)}
                  className={getInputClasses('preparationTime')}
                  placeholder="ex. 30"
                />
                {errors.preparationTime && (
                  <p className="mt-1 text-sm text-red-500 flex items-center">
                    <AlertCircle size={14} className="mr-1" /> {errors.preparationTime}
                  </p>
                )}
              </div>
            </div>
          </motion.div>

          <div className="flex justify-end space-x-3 pt-4 mt-4 border-t border-gray-100">
            <motion.button
              type="button"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
            >
              Annuler
            </motion.button>
            <motion.button
              type="submit"
              className={`px-6 py-2 bg-red-600 text-white rounded-lg shadow-sm flex items-center justify-center min-w-[120px] ${
                isSubmitting ? 'opacity-80' : ''
              }`}
              whileHover={{ scale: 1.02, boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)' }}
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : null}
              {dish || isUpdating ? (isSubmitting ? 'Mise à jour...' : 'Mettre à jour') : isSubmitting ? 'Ajout...' : 'Ajouter'}
            </motion.button>
          </div>
        </form>
      </div>
    </Modal>
  );
};