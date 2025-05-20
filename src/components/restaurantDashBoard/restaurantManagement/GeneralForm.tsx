import { useState } from "react";
import { Save, Check, AlertTriangle } from "lucide-react";
import { Restaurant } from "../../../store/useRestaurantStore";
import useUser from "../../../hooks/useUser";
import { toast } from "react-toastify";
import { User } from "../../../store/authStore";

interface GeneralFormProps {
  restaurant: Restaurant;
  handleGeneralChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleFileChange: (name: string, value: string) => void; // New handler for file inputs
  handleSave: () => void;
}

export default function GeneralForm({ restaurant, handleGeneralChange, handleFileChange }: GeneralFormProps) {
  const [phoneValid, setPhoneValid] = useState(true);
  const [logoPreview, setLogoPreview] = useState<string | null>(restaurant.restaurantLogo || null);
  const [imagePreview, setImagePreview] = useState<string | null>(restaurant.restaurantImage || null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const { updateUser } = useUser();
  const [isSaving, setIsSaving] = useState(false)

  const validatePhone = (value: string) => {
    const phoneRegex = /^\+243\s?\d{3}\s?\d{3}\s?\d{3}$/;
    setPhoneValid(phoneRegex.test(value));

  };

 const handleSave = async () => {
  setIsSaving(true);
  const toastId = toast.loading("Sauvegarde en cours, vous pouvez changer de page");

  try {
    await updateUser(restaurant.id as string, restaurant as unknown as User);
    toast.success("Sauvegarde réussie", {  toastId });
  } catch (error) {
    toast.error("Erreur lors de la sauvegarde des informations.", {toastId });
  } finally {
    setIsSaving(false);
  }
};

  

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'restaurantLogo' | 'restaurantImage') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      if (field === 'restaurantLogo') {
        setLogoError('Veuillez sélectionner une image JPEG ou PNG.');
        setLogoPreview(null);
      } else {
        setImageError('Veuillez sélectionner une image JPEG ou PNG.');
        setImagePreview(null);
      }
      return;
    }

    // Clear errors
    if (field === 'restaurantLogo') {
      setLogoError(null);
    } else {
      setImageError(null);
    }

    // Read file as base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      if (field === 'restaurantLogo') {
        setLogoPreview(base64String);
      } else {
        setImagePreview(base64String);
      }
      handleFileChange(field, base64String);
    };
    reader.onerror = () => {
      if (field === 'restaurantLogo') {
        setLogoError('Erreur lors du chargement de l\'image.');
      } else {
        setImageError('Erreur lors du chargement de l\'image.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Informations générales</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="restaurantName" className="block text-sm font-medium text-gray-700">
            Nom du restaurant
          </label>
          <div className="relative mt-1">
            <input
              type="text"
              name="restaurantName"
              id="restaurantName"
              value={restaurant.restaurantName}
              onChange={handleGeneralChange}
              placeholder="Ex: Chez Maman"
              className="block w-full px-4 py-3 rounded-md border-blue-500 shadow-sm focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
            />
            {restaurant.restaurantName && (
              <Check className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
            )}
          </div>
        </div>
        <div>
          <label htmlFor="restaurantCity" className="block text-sm font-medium text-gray-700">
            Ville
          </label>
          <div className="relative mt-1">
            <input
              type="text"
              name="restaurantCity"
              id="restaurantCity"
              value={restaurant.restaurantCity}
              onChange={handleGeneralChange}
              placeholder="Ex: Kinshasa"
              className="block px-4 w-full py-3 rounded-md border-blue-500 shadow-sm focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
            />
            {restaurant.restaurantCity && (
              <Check className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
            )}
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="restaurantAddress" className="block text-sm font-medium text-gray-700">
            Adresse
          </label>
          <div className="relative mt-1">
            <input
              type="text"
              name="restaurantAddress"
              id="restaurantAddress"
              value={restaurant.restaurantAddress}
              onChange={handleGeneralChange}
              placeholder="Ex: 123 Avenue Lumumba"
              className="block px-4 w-full py-3 rounded-md border-blue-500 shadow-sm focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
            />
            {restaurant.restaurantAddress && (
              <Check className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
            )}
          </div>
        </div>
        <div>
          <label htmlFor="restaurantPhoneNumber" className="block text-sm font-medium text-gray-700">
            Numéro de téléphone
          </label>
          <div className="relative mt-1">
            <input
              type="tel"
              name="restaurantPhoneNumber"
              id="restaurantPhoneNumber"
              value={restaurant.restaurantPhoneNumber}
              onChange={(e) => {
                handleGeneralChange(e);
                validatePhone(e.target.value);
              }}
              placeholder="Ex: +243 123 456 789"
              className={`block px-4 w-full py-3 rounded-md border-blue-500 shadow-sm focus:ring-blue-600 focus:border-blue-600 sm:text-sm ${!phoneValid ? "border-red-500" : ""}`}
            />
            {phoneValid && restaurant.restaurantPhoneNumber && (
              <Check className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
            )}
            {!phoneValid && (
              <AlertTriangle className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-red-500" />
            )}
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="restaurantDescription" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <div className="relative mt-1">
            <textarea
              id="restaurantDescription"
              name="restaurantDescription"
              rows={4}
              value={restaurant.restaurantDescription}
              onChange={handleGeneralChange}
              placeholder="Décrivez votre restaurant..."
              className="block px-4 w-full py-3 rounded-md border-blue-500 shadow-sm focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
            />
            {restaurant.restaurantDescription && (
              <Check className="absolute right-2 top-4 h-4 w-4 text-green-500" />
            )}
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="restaurantLogo" className="block text-sm font-medium text-gray-700">
            Logo du restaurant
          </label>
          <input
            type="file"
            name="restaurantLogo"
            id="restaurantLogo"
            accept="image/jpeg,image/png"
            onChange={(e) => handleImageUpload(e, 'restaurantLogo')}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {logoError && <p className="mt-1 text-sm text-red-500">{logoError}</p>}
          {logoPreview && (
            <img
              src={logoPreview}
              alt="Aperçu du logo"
              className="mt-2 h-48 w-full object-cover rounded-lg"
              onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/800x400")}
            />
          )}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="restaurantImage" className="block text-sm font-medium text-gray-700">
            Image du restaurant
          </label>
          <input
            type="file"
            name="restaurantImage"
            id="restaurantImage"
            accept="image/jpeg,image/png"
            onChange={(e) => handleImageUpload(e, 'restaurantImage')}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {imageError && <p className="mt-1 text-sm text-red-500">{imageError}</p>}
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Aperçu de l'image"
              className="mt-2 h-48 w-full object-cover rounded-lg"
              onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/800x400")}
            />
          )}
        </div>
      </div>
      <button
      disabled={isSaving}
        onClick={handleSave}
        className="mt-6 w-full md:w-auto px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors duration-200 flex items-center justify-center"
      >
        <Save className="mr-2 h-4 w-4" />
        Sauvegarder
      </button>
    </div>
  );
}