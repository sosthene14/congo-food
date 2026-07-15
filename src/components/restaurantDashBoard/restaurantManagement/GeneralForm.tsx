//@ts-nocheck

import { useState } from "react";
import { Save,  X, Plus } from "lucide-react";
import Select from "react-select";
import { motion, AnimatePresence } from "framer-motion";
import { Restaurant } from "../../../store/useRestaurantStore";
import useUser from "../../../hooks/useUser";
import { User } from "../../../store/authStore";
import { useCityStore } from "../../../store/useCitiesStore";
import useCities from "../../../hooks/useCities";
import toast from "react-hot-toast";

interface GeneralFormProps {
  restaurant: Restaurant;
  handleGeneralChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleFileChange: (name: string, value: string) => void;
  handleSave: () => void;
}

export default function GeneralForm({ restaurant  }: GeneralFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDistrict, setNewDistrict] = useState('');
  const [districtError, setDistrictError] = useState<string | null>(null);

  const { updateUser } = useUser();
  const { cities, districts, deliveryPrices, addDistrict, addDeliveryPrice, removeDeliveryPrice } = useCityStore();
  const { addDistrict: addDistrictAPI, addDeliveryPrice: addDeliveryPriceAPI, deleteDeliveryPrice: deleteDeliveryPriceAPI, loading } = useCities();

  // États pour la gestion des prix de livraison
  const [selectedCity, setSelectedCity] = useState<{ value: string; label: string } | null>(null);
  const [selectedDistricts, setSelectedDistricts] = useState<{ value: string; label: string }[]>([]);
  const [selectAllDistricts, setSelectAllDistricts] = useState(false);
  const [deliveryPrice, setDeliveryPrice] = useState('');

  // Options pour react-select
  const cityOptions = cities.map(city => ({ value: city.id, label: city.name }));
  const selectedCityData = cities.find(city => city.id === selectedCity?.value);
  const districtOptions = selectedCityData?.districts?.map(district => ({ value: district.id, label: district.name })) || [];

  // Styles pour react-select
  const selectStyles = {
    control: (provided: any) => ({
      ...provided,
      borderColor: '#d1d5db',
      borderRadius: '0.5rem',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#f97316',
      },
      minHeight: '38px',
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: '0.5rem',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#f97316' : state.isFocused ? '#fff7ed' : 'white',
      color: state.isSelected ? 'white' : '#1f2937',
      '&:hover': {
        backgroundColor: '#fff7ed',
      },
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: '#1f2937',
    }),
  };

 

 

  // Gérer la sélection de tous les quartiers
  const handleSelectAllDistricts = () => {
    if (!selectAllDistricts) {
      setSelectedDistricts(districtOptions);
    } else {
      setSelectedDistricts([]);
    }
    setSelectAllDistricts(!selectAllDistricts);
  };

  // Ajouter un prix de livraison pour plusieurs quartiers ou tous les quartiers
  const handleAddDeliveryPrice = async () => {
    if (!selectedCity || !deliveryPrice) {
      toast.error('Veuillez sélectionner une ville et entrer un prix.', { position: 'top-right' });
      return;
    }

    const price = parseFloat(deliveryPrice);
    if (isNaN(price) || price < 0) {
      toast.error('Veuillez entrer un prix valide.', { position: 'top-right' });
      return;
    }

    try {
      // Si "Tous les quartiers" est sélectionné, envoyer null pour districtId
      // Sinon, envoyer la liste des IDs des quartiers sélectionnés
      const districtId = selectAllDistricts ? null : selectedDistricts.map(d => d.value);
      const newPrices = await addDeliveryPriceAPI({
        cityId: selectedCity.value,
        districtId, // Peut être null (tous les quartiers) ou un tableau d'IDs
        price,
      });

      // Ajouter les nouveaux prix au store
      addDeliveryPrice(newPrices); // newPrices est un tableau
      setSelectedCity(null);
      setSelectedDistricts([]);
      setSelectAllDistricts(false);
      setDeliveryPrice('');
      toast.success('Prix de livraison ajouté(s) avec succès !', { position: 'top-right' });
    } catch (error) {
      // Error is already handled by useCities hook via toast
    }
  };

  // Supprimer un prix de livraison
  const handleRemoveDeliveryPrice = async (id: string) => {
    try {
      await deleteDeliveryPriceAPI(id);
      removeDeliveryPrice(id);
    } catch (error) {
      // Error is already handled by useCities hook via toast
    }
  };

  // Ajouter un nouveau quartier via la modale
  const handleAddDistrict = async () => {
    if (!newDistrict.trim()) {
      setDistrictError('Veuillez entrer un nom de quartier.');
      return;
    }

    if (!selectedCity) {
      setDistrictError('Veuillez sélectionner une ville.');
      return;
    }

    try {
      const newDistrictData = await addDistrictAPI({ name: newDistrict, cityId: selectedCity.value });
      addDistrict(newDistrictData);
      setNewDistrict('');
      setIsModalOpen(false);
      setDistrictError(null);
    } catch (error) {
      // Error is already handled by useCities hook via toast
    }
  };

  // Sauvegarde avec les prix de livraison
  const handleSaveWithPrices = async () => {
    setIsSaving(true);
    try {
      const updatedRestaurant = {
        ...restaurant,
        restaurantDeliveryPrices: deliveryPrices.map(price => price.id), // Use `id` instead of `id`
      };
      await updateUser(restaurant.id as string, updatedRestaurant as unknown as User);
      toast.success('Informations sauvegardées !', { position: 'top-right' });
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde.', { position: 'top-right' });
    } finally {
      setIsSaving(false);
    }
  };

  console.log(deliveryPrices);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Informations générales</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ... Existing fields (restaurantName, restaurantCity, etc.) remain unchanged ... */}
        <hr className="my-4 border-gray-200 w-full h-2 flex items-center justify-center" />
        <div className="md:col-span-2">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Prix de livraison</h4>
          <div className="space-y-4">
            {/* Sélection de ville et quartiers */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700">Ville</label>
                <Select
                  options={cityOptions}
                  value={selectedCity}
                  onChange={(option) => {
                    setSelectedCity(option);
                    setSelectedDistricts([]);
                    setSelectAllDistricts(false);
                  }}
                  styles={selectStyles}
                  placeholder="Sélectionner une ville"
                  className="mt-1"
                />
              </div>
              {selectedCity && (
                <>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">Quartiers</label>
                    <Select
                      isMulti
                      options={districtOptions}
                      value={selectedDistricts}
                      onChange={setSelectedDistricts}
                      styles={selectStyles}
                      placeholder="Sélectionner un ou plusieurs quartiers"
                      className="mt-1"
                      isDisabled={selectAllDistricts}
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={selectAllDistricts}
                        onChange={handleSelectAllDistricts}
                        className="mr-2"
                      />
                      Tous les quartiers
                    </label>
                  </div>
                </>
              )}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700">Prix (XOF)</label>
                <input
                  type="number"
                  value={deliveryPrice}
                  onChange={(e) => setDeliveryPrice(e.target.value)}
                  placeholder="Ex: 5000"
                  className="mt-1 block w-full px-4 py-3 rounded-md border border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
              </div>
            </div>
            {/* Bouton pour ajouter un prix */}
            <button
              onClick={handleAddDeliveryPrice}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors duration-200 flex items-center disabled:opacity-50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter le prix
            </button>
            {/* Bouton pour ajouter un quartier si la ville est sélectionnée */}
            {selectedCity && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-2 bg-white rounded-lg border border-orange-500 px-4 py-2 flex items-center text-sm text-orange-500 hover:text-orange-600"
              >
                <Plus className="h-4 w-4 mr-1" />
                Ajouter un quartier
              </button>
            )}
            {/* Liste des prix de livraison */}
            <div className="mt-4">
              <h5 className="text-sm font-medium text-gray-700">Prix définis</h5>
              {deliveryPrices.length > 0 ? (
                <motion.ul
                  className="mt-2 space-y-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <AnimatePresence>
                    {deliveryPrices
                      .filter((price) => price.restaurant === restaurant.id)
                      .map((price) => {
                        const city = typeof price.city === 'object'
                          ? price.city
                          : cities.find(city => city.id === price.city) || { name: 'Unknown City' };
                        const district = price.district && typeof price.district === 'object'
                          ? price.district
                          : price.district
                            ? districts.find(d => d.id === price.district) || { name: 'Unknown District' }
                            : null;

                        return (
                          <motion.li
                            key={price.id}
                            className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                          >
                            <span>
                              {city.name} {district ? `(${district.name})` : '(Tous les quartiers)'} : {price.price} XOF
                            </span>
                            <button
                              onClick={() => handleRemoveDeliveryPrice(price.id)}
                              className="text-red-500 hover:text-red-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </motion.li>
                        );
                      })}
                  </AnimatePresence>
                </motion.ul>
              ) : (
                <p className="text-sm text-gray-500">Aucun prix de livraison défini.</p>
              )}
            </div>
          </div>
        </div>
        {/* ... Existing fields (restaurantLogo, restaurantImage, etc.) remain unchanged ... */}
      </div>
      {/* Modale pour ajouter un quartier */}
      {isModalOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-lg p-6 w-full max-w-md"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.8 }}
          >
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Ajouter un quartier</h4>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Nom du quartier</label>
              <input
                type="text"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                placeholder="Ex: Lumumba"
                className="mt-1 block w-full px-4 py-3 rounded-md border border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
              />
              {districtError && <p className="mt-1 text-sm text-red-500">{districtError}</p>}
            </div>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={handleAddDistrict}
                disabled={loading}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
              >
                Ajouter
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      <button
        disabled={isSaving || loading}
        onClick={handleSaveWithPrices}
        className="mt-6 w-full md:w-auto px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors duration-200 flex items-center justify-center disabled:opacity-50"
      >
        <Save className="mr-2 h-4 w-4" />
        Sauvegarder
      </button>
    </div>
  );
}