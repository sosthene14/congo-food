
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { useState } from 'react';
import Select from 'react-select';

import { message } from 'antd';
import { useCategoryStore } from '../../../store/useCategoryStore';
import { Category } from '../../../types/categories';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
}

export const CategoryFilter = ({ categories, selectedCategory, setSelectedCategory }: CategoryFilterProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined);
  const { deleteCategory } = useCategoryStore();



  const handleDeleteCategory = async (category: Category) => {
    try {

 

      await deleteCategory(category.id);
      if (selectedCategory === category.name) {
        setSelectedCategory(null);
      }
    } catch (error) {
      message.error('Une erreur est survenue lors de la suppression de la catégorie');
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const CustomOption = ({ innerProps, label, data }: any) => {
    if (data.value === '') {
      return (
        <div {...innerProps} className="px-3 py-2 hover:bg-red-50 cursor-pointer">
          {label}
        </div>
      );
    }

    const category = categories.find((cat) => cat.id === data.value);

    return (
      <div
        {...innerProps}
        className="px-3 py-2 hover:bg-red-50 cursor-pointer flex items-center justify-between"
      >
        <div className="flex items-center space-x-2">
   
          <span>{label}</span>
    
        </div>
     
      </div>
    );
  };

  const selectOptions = [
    { value: '', label: 'Toutes les catégories' },
    ...categories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      border: '1px solid #d1d5db',
      borderRadius: '0.5rem',
      padding: '0.25rem 0.5rem',
      boxShadow: state.isFocused ? '0 0 0 2px #ef4444' : 'none',
      '&:hover': {
        borderColor: '#ef4444',
      },
      fontSize: '0.875rem',
      lineHeight: '1.25rem',
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: '0.5rem',
      overflow: 'hidden',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#fef2f2' : state.isFocused ? '#fef2f2' : 'white',
      color: state.isSelected ? '#dc2626' : '#374151',
      '&:hover': {
        backgroundColor: '#fef2f2',
      },
      fontSize: '0.875rem',
      padding: 0,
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

  return (
    <motion.div
      className="flex items-center space-x-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2 }}
        className="min-w-[200px]"
      >
        <Select
          options={selectOptions}
          value={selectOptions.find((option) => option.value === (selectedCategory || ''))}
          onChange={(option) => setSelectedCategory(option?.value || null)}
          styles={customStyles}
          placeholder="Sélectionner une catégorie"
          isSearchable={false}
          components={{ Option: CustomOption }}
        />
      </motion.div>
      {/* <input
        type="text"
        value={newCategory}
        onChange={(e) => setNewCategory(e.target.value)}
        placeholder="Nouvelle catégorie..."
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
      />
      <motion.button
        className="p-2 bg-red-600 text-white rounded-lg"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleAddCategory}
      >
        <Plus size={16} />
      </motion.button> */}
      <motion.button
        className="p-2 bg-red-600 text-white rounded-lg"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          setEditingCategory(undefined);
          setIsModalOpen(true);
        }}
      >
        <Plus size={16} />
      </motion.button>
  
    </motion.div>
  );
};