import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Home, ChevronLeft, ChevronRight } from "lucide-react";
import useUser from "../hooks/useUser";
import useAuthStore, { User } from "../store/authStore";
import { TimePicker, message } from "antd";
import dayjs from "dayjs";
import { RestauDashBoard } from "../components/restaurantDashBoard/RestauDashBoard";
import { fileToBase64 } from "../types/lib";
import { Restaurant } from "../store/useRestaurantStore";
import imageCompression from "browser-image-compression";



type Hours = {
  start: string;
  end: string;
};

type DefaultOpeningHours = {
  monday: Hours[];
  tuesday: Hours[];
  wednesday: Hours[];
  thursday: Hours[];
  friday: Hours[];
  saturday: Hours[];
  sunday: Hours[];
};

// Type for tracking steps
type Steps = {
  basicInfo: boolean;
  location: boolean;
  contact: boolean;
  details: boolean;
  hours: boolean;
  recap: boolean;
};

// Utility function to validate Base64 strings
const isValidBase64 = (str: string): boolean => {
  return str.startsWith("data:image/") && str.includes(";base64,");
};



export default function Dashboard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [restaurant, setRestaurant] = useState<Restaurant>({
    restaurantName: "",
    restaurantAddress: "",
    restaurantPosition: { lat: 0, lng: 0 },
    restaurantCity: "",
    restaurantPhoneNumber: "",
    restaurantLogo: "",
    restaurantImage: "",
    restaurantDescription: "",
    restaurantDefaultOpeningHours: {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: [],
    },
  });

  const [completed, setCompleted] = useState<Steps>({
    basicInfo: false,
    location: false,
    contact: false,
    details: false,
    hours: false,
    recap: false,
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const { updateUser, getUserById, isLoading: userLoading } = useUser();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // Check if user has a restaurant
  useEffect(() => {
    const checkUserRestaurant = async () => {
      if (!user || !user.id) {
        setIsCheckingUser(false);
        return;
      }
  
      if (user.restaurantName && user.restaurantName.trim().length > 0) {
        setIsCheckingUser(false);
        return;
      }
  
      try {
        const userData = await getUserById(user.id);
        if (userData) {
          setRestaurant((prev) => ({
            ...prev,
            restaurantName: userData.restaurantName || "",
            restaurantAddress: userData.restaurantAddress || "",
            restaurantCity: userData.restaurantCity || "",
            restaurantPhoneNumber: userData.restaurantPhoneNumber || "",
            restaurantLogo: userData.restaurantLogo || "",
            restaurantImage: userData.restaurantImage || "",
            restaurantDescription: userData.restaurantDescription || "",
            restaurantDefaultOpeningHours:
              typeof userData.restaurantDefaultOpeningHours === "string"
                ? JSON.parse(userData.restaurantDefaultOpeningHours)
                : userData.restaurantDefaultOpeningHours || {
                    monday: [],
                    tuesday: [],
                    wednesday: [],
                    thursday: [],
                    friday: [],
                    saturday: [],
                    sunday: [],
                  },
          } as unknown as Restaurant));
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        message.error("Erreur lors de la vérification des données utilisateur.");
      } finally {
        setIsCheckingUser(false);
      }
    };
  
    checkUserRestaurant();
  }, [user?.id]);

  // Function to update restaurant data
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRestaurant((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Function to handle logo file upload
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setRestaurant((prev) => ({
        ...prev,
        restaurantLogo: "",
      }));
      return;
    }

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      message.error("Veuillez sélectionner une image au format PNG, JPEG ou JPG.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("L'image ne doit pas dépasser 5 Mo.");
      return;
    }

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      console.log(`Original file size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`Compressed file size: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`);

      const base64String = await fileToBase64(compressedFile);

      if (!isValidBase64(base64String)) {
        message.error("L'image compressée n'est pas valide.");
        return;
      }

      setRestaurant((prev) => ({
        ...prev,
        restaurantLogo: base64String,
      }));
    } catch (error) {
      console.error("Error compressing or converting image:", error);
      message.error("Une erreur est survenue lors du traitement de l'image.");
    }
  };

  // Function to handle restaurant image file upload
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setRestaurant((prev) => ({
        ...prev,
        restaurantImage: "",
      }));
      return;
    }

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      message.error("Veuillez sélectionner une image au format PNG, JPEG ou JPG.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("L'image ne doit pas dépasser 5 Mo.");
      return;
    }

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      console.log(`Original file size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`Compressed file size: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`);

      const base64String = await fileToBase64(compressedFile);

      if (!isValidBase64(base64String)) {
        message.error("L'image compressée n'est pas valide.");
        return;
      }

      setRestaurant((prev) => ({
        ...prev,
        restaurantImage: base64String,
      }));
    } catch (error) {
      console.error("Error compressing or converting image:", error);
      message.error("Une erreur est survenue lors du traitement de l'image.");
    }
  };

  // Function to update default opening hours
  const handleHoursChange = (
    day: keyof DefaultOpeningHours,
    periodIndex: number,
    field: "start" | "end",
    value: string
  ) => {
    setRestaurant((prev) => {
      const defaultOpeningHours = prev.restaurantDefaultOpeningHours ?? {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      };
      const updatedHours = [...(defaultOpeningHours[day] || [])];
      if (!updatedHours[periodIndex]) {
        updatedHours[periodIndex] = { start: "", end: "" };
      }
      updatedHours[periodIndex] = { ...updatedHours[periodIndex], [field]: value };
      return {
        ...prev,
        restaurantDefaultOpeningHours: {
          ...defaultOpeningHours,
          [day]: updatedHours,
        },
      };
    });
  };

  // Function to add a new period for a day
  const addPeriod = (day: keyof DefaultOpeningHours) => {
    setRestaurant((prev) => {
      const defaultOpeningHours = prev.restaurantDefaultOpeningHours ?? {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      };
      const updatedHours = [...(defaultOpeningHours[day] || [])];
      updatedHours?.push({ start: "08:00", end: "14:00" });
      return {
        ...prev,
        restaurantDefaultOpeningHours: {
          ...defaultOpeningHours,
          [day]: updatedHours,
        },
      };
    });
  };

  // Function to remove a period for a day
  const removePeriod = (day: keyof DefaultOpeningHours, periodIndex: number) => {
    setRestaurant((prev) => {
      const defaultOpeningHours = prev.restaurantDefaultOpeningHours ?? {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      };
      const updatedHours = [...(defaultOpeningHours[day] || [])];
      updatedHours.splice(periodIndex, 1);
      return {
        ...prev,
        restaurantDefaultOpeningHours: {
          ...defaultOpeningHours,
          [day]: updatedHours,
        },
      };
    });
  };

  // Function to set Monday's hours for all days
  const setAllDaysHours = () => {
    setRestaurant((prev) => {
      const defaultOpeningHours = prev.restaurantDefaultOpeningHours ?? {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      };
      const mondayHours = [...defaultOpeningHours.monday];
      return {
        ...prev,
        restaurantDefaultOpeningHours: {
          monday: mondayHours,
          tuesday: mondayHours,
          wednesday: mondayHours,
          thursday: mondayHours,
          friday: mondayHours,
          saturday: mondayHours,
          sunday: mondayHours,
        },
      };
    });
    message.success("Horaires du lundi appliqués à tous les jours");
  };

  // Function to get current location
  const getCurrentLocation = () => {
    setLocationError("");
    setLoading(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setRestaurant((prev) => ({
            ...prev,
            restaurantPosition: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
          }));
          setLoading(false);
        },
        (error: GeolocationPositionError) => {
          setLocationError("Impossible d'obtenir votre position. Veuillez vérifier vos paramètres de localisation.");
          setLoading(false);
          console.error("Geolocation error:", error.message);
        }
      );
    } else {
      setLocationError("La géolocalisation n'est pas supportée par votre navigateur.");
      setLoading(false);
    }
  };

  // Validate form at each step
  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return restaurant.restaurantName.trim() !== "";
      case 2:
        return restaurant.restaurantAddress.trim() !== "" && restaurant.restaurantCity?.trim() !== "";
      case 3:
        return restaurant.restaurantPhoneNumber?.trim() !== "";
      case 4:
        return true; // Optional fields
      case 5:
        return true; // Hours are optional
      case 6:
        return true; // Recap step
      default:
        return false;
    }
  };

  // Go to the next step
  const nextStep = () => {
    if (validateStep(currentStep)) {
      switch (currentStep) {
        case 1:
          setCompleted((prev) => ({ ...prev, basicInfo: true }));
          break;
        case 2:
          setCompleted((prev) => ({ ...prev, location: true }));
          break;
        case 3:
          setCompleted((prev) => ({ ...prev, contact: true }));
          break;
        case 4:
          setCompleted((prev) => ({ ...prev, details: true }));
          break;
        case 5:
          setCompleted((prev) => ({ ...prev, hours: true }));
          break;
        case 6:
          setCompleted((prev) => ({ ...prev, recap: true }));
          break;
      }

      if (currentStep < 6) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  // Go to the previous step
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Submit the form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (currentStep !== 6 || !user) {
      message.error("Utilisateur non authentifié ou étape invalide.");
      return;
    }
  
    setLoading(true);
  
    try {
     
      // Combine user data with restaurant data
      const data = {
        ...restaurant,
        email:user.email,
        id:user.id,
        name:user.name,
        role:user.role
      };
      
      
      const res = await updateUser(user.id, data as User);
      if (res) {
        setSuccess(true);
        message.success("Restaurant ajouté avec succès!");
        window.location.reload()
        
      } else {
        setSuccess(false);
        message.error("Erreur lors de l'enregistrement du restaurant.");
      }
    } catch (error) {
      message.error("Une erreur est survenue. Veuillez réessayer.");
      console.error("Error during submission:", error);
    }
    setLoading(false);
  };

  // Calculate progress (6 steps, 16.67% each)
  const progress = (Object.values(completed).filter(Boolean).length / 6) * 100;

  // Return to home
  const goToHome = async () => {
    await logout();
    navigate("/");
  };

  // Marketplace logo
  const MarketplaceLogo = () => (
    <div className="flex items-center justify-center mb-6">
      <div className="flex items-center text-orange-600 font-bold text-2xl">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 mr-2"
        >
          <path d="M12.378 1.602a.75.75 0 00-.756 0L3 6.632l9 5.25 9-5.25-8.622-5.03zM21.75 7.93l-9 5.25v9l8.628-5.032a.75.75 0 00.372-.648V7.93zM11.25 22.18v-9l-9-5.25v8.57a.75.75 0 00.372.648l8.628 5.033z" />
        </svg>
        FoodMarket
      </div>
    </div>
  );

  // Step 1: Basic Info
  const renderStep1 = () => (
    <div className={`space-y-4 transition-opacity duration-500 `}>
      <h3 className="text-lg font-medium text-gray-800">Parlez-nous de votre restaurant</h3>
      <p className="text-gray-600">Commençons par les informations essentielles 🍽️</p>
      <div className="space-y-4">
        <div>
          <label htmlFor="restaurantName" className="block text-sm font-medium text-gray-700">
            Nom du restaurant *
          </label>
          <input
            type="text"
            id="restaurantName"
            name="restaurantName"
            value={restaurant.restaurantName}
            onChange={handleChange}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (validateStep(1)) {
                  nextStep();
                } else {
                  message.error("Veuillez remplir le nom du restaurant.");
                }
              }
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring focus:ring-orange-200 p-2 border"
            placeholder="Le Petit Gourmet"
            required
          />
        </div>
      </div>
    </div>
  );

  // Step 2: Location
  const renderStep2 = () => (
    <div className={`space-y-4 transition-opacity duration-500 `}>
      <h3 className="text-lg font-medium text-gray-800">Où se trouve votre restaurant?</h3>
      <p className="text-gray-600">Aidez vos clients à vous trouver facilement 📍</p>
      <div className="space-y-4">
        <div>
          <label htmlFor="restaurantAddress" className="block text-sm font-medium text-gray-700">
            Adresse complète *
          </label>
          <input
            type="text"
            id="restaurantAddress"
            name="restaurantAddress"
            value={restaurant.restaurantAddress}
            onChange={handleChange}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (validateStep(2)) {
                  nextStep();
                } else {
                  message.error("Veuillez remplir l'adresse et la ville.");
                }
              }
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring focus:ring-orange-200 p-2 border"
            placeholder="123 rue de la Gastronomie"
            required
          />
        </div>
        <div>
          <label htmlFor="restaurantCity" className="block text-sm font-medium text-gray-700">
            Ville *
          </label>
          <input
            type="text"
            id="restaurantCity"
            name="restaurantCity"
            value={restaurant.restaurantCity}
            onChange={handleChange}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (validateStep(2)) {
                  nextStep();
                } else {
                  message.error("Veuillez remplir l'adresse et la ville.");
                }
              }
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring focus:ring-orange-200 p-2 border"
            placeholder="Paris"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Position géographique (optionnel)
          </label>
          <div className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={getCurrentLocation}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-300 transform hover:scale-105"
              disabled={loading}
            >
              {loading ? <span>Localisation en cours...</span> : <span>Utiliser ma position actuelle</span>}
            </button>
            {locationError && <p className="text-red-500 text-sm">{locationError}</p>}
            {restaurant?.restaurantPosition?.lat !== 0 && restaurant?.restaurantPosition?.lng !== 0 && (
              <div className="text-sm text-green-600 flex items-center">
                <Check className="w-4 h-4 mr-1" /> Position obtenue avec succès
              </div>
            )}
            <p className="text-sm text-gray-500">
              Vous pouvez passer cette étape si vous ne souhaitez pas partager votre position.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Step 3: Contact
  const renderStep3 = () => (
    <div className={`space-y-4 transition-opacity duration-500 `}>
      <h3 className="text-lg font-medium text-gray-800">Comment vous contacter?</h3>
      <p className="text-gray-600">Permettez à vos clients de vous joindre facilement 📞</p>
      <div>
        <label htmlFor="restaurantPhoneNumber" className="block text-sm font-medium text-gray-700">
          Numéro de téléphone *
        </label>
        <input
          type="tel"
          id="restaurantPhoneNumber"
          name="restaurantPhoneNumber"
          value={restaurant.restaurantPhoneNumber}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (validateStep(3)) {
                nextStep();
              } else {
                message.error("Veuillez remplir le numéro de téléphone.");
              }
            }
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring focus:ring-orange-200 p-2 border"
          placeholder="01 23 45 67 89"
          required
        />
      </div>
    </div>
  );

  // Step 4: Additional Details
  const renderStep4 = () => (
    <div className={`space-y-4 transition-opacity duration-500 `}>
      <h3 className="text-lg font-medium text-gray-800">Ajoutez plus de détails</h3>
      <p className="text-gray-600">Démarquez-vous avec une belle présentation ✨</p>
      <div className="space-y-4">
        <div>
          <label htmlFor="restaurantLogo" className="block text-sm font-medium text-gray-700">
            Logo de l'entreprise
          </label>
          <input
            type="file"
            id="restaurantLogo"
            name="restaurantLogo"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleLogoChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
          />
          <p className="mt-1 text-sm text-gray-500">
            Téléchargez le logo de votre entreprise (PNG, JPEG, JPG, max 5 Mo).
          </p>
          {restaurant.restaurantLogo && (
            <div className="mt-2">
              <img
                src={restaurant.restaurantLogo}
                alt="Logo Preview"
                className="max-w-xs rounded-md"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  message.error("Impossible de prévisualiser le logo.");
                }}
              />
            </div>
          )}
        </div>
        <div>
          <label htmlFor="restaurantImage" className="block text-sm font-medium text-gray-700">
            Image de l'entreprise
          </label>
          <input
            type="file"
            id="restaurantImage"
            name="restaurantImage"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleImageChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
          />
          <p className="mt-1 text-sm text-gray-500">
            Téléchargez une image de votre restaurant (PNG, JPEG, JPG, max 5 Mo).
          </p>
          {restaurant.restaurantImage && (
            <div className="mt-2">
              <img
                src={restaurant.restaurantImage}
                alt="Restaurant Image Preview"
                className="max-w-xs rounded-md"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  message.error("Impossible de prévisualiser l'image.");
                }}
              />
            </div>
          )}
        </div>
        <div>
          <label htmlFor="restaurantDescription" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            id="restaurantDescription"
            name="restaurantDescription"
            value={restaurant.restaurantDescription}
            onChange={handleChange}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring focus:ring-orange-200 p-2 border"
            placeholder="Décrivez l'ambiance et la cuisine de votre restaurant..."
          />
        </div>
      </div>
    </div>
  );

  // Step 5: Default Opening Hours
  const renderStep5 = () => (
    <div className={`space-y-4 transition-opacity duration-500`}>
      <h3 className="text-lg font-medium text-gray-800">Définissez vos horaires d'ouverture par défaut</h3>
      <p className="text-gray-600">
        Indiquez les horaires habituels de votre restaurant pour chaque jour. Vous pourrez les modifier ou
        ajouter des exceptions plus tard via le calendrier de gestion.
      </p>
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={setAllDaysHours}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-300 transform hover:scale-105"
          disabled={restaurant?.restaurantDefaultOpeningHours?.monday.length === 0}
        >
          Appliquer les horaires du lundi à tous les jours
        </button>
      </div>
      <div className="space-y-6">
        {(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const).map(
          (day) => (
            <div key={day} className="border border-gray-200 rounded-md p-4">
              <h4 className="text-sm font-medium text-gray-700 capitalize">
                {new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(
                  new Date(
                    2025,
                    0,
                    6 + ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].indexOf(day)
                  )
                )}
              </h4>
              <div className="mt-2 space-y-4">
                {(restaurant.restaurantDefaultOpeningHours?.[day] ?? []).length === 0 ? (
                  <p className="text-gray-500">Fermé</p>
                ) : (
                  (restaurant.restaurantDefaultOpeningHours?.[day] ?? []).map((hours: Hours, index: number) => (
                    <div key={index} className="flex items-center space-x-4">
                      <TimePicker
                        format="HH:mm"
                        value={hours.start ? dayjs(hours.start, "HH:mm") : null}
                        onChange={(_time, timeString) =>
                          handleHoursChange(day, index, "start", typeof timeString === "string" ? timeString : "")
                        }
                        className="w-32"
                        placeholder="Début"
                      />
                      <span className="text-gray-600">-</span>
                      <TimePicker
                        format="HH:mm"
                        value={hours.end ? dayjs(hours.end, "HH:mm") : null}
                        onChange={(_time, timeString) =>
                          handleHoursChange(day, index, "end", typeof timeString === "string" ? timeString : "")
                        }
                        className="w-32"
                        placeholder="Fin"
                      />
                      <button
                        type="button"
                        onClick={() => removePeriod(day, index)}
                        className="text-red-500 hover:text-red-700"
                        aria-label={`Supprimer la période ${index + 1} pour ${new Intl.DateTimeFormat("fr-FR", {
                          weekday: "long",
                        }).format(
                          new Date(
                            2025,
                            0,
                            6 +
                              [
                                "monday",
                                "tuesday",
                                "wednesday",
                                "thursday",
                                "friday",
                                "saturday",
                                "sunday",
                              ].indexOf(day)
                          )
                        )}`}
                      >
                        Supprimer
                      </button>
                    </div>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => addPeriod(day)}
                  className="text-orange-500 hover:text-orange-700 text-sm"
                >
                  + Ajouter une période
                </button>
              </div>
            </div>
          )
        )}
        <p className="text-sm text-gray-500">
          Ces horaires sont optionnels à ce stade. Vous pouvez les définir ou les modifier plus tard dans
          votre espace de gestion.
        </p>
      </div>
    </div>
  );

  // Step 6: Recap
  const renderStep6 = () => (
    <div className={`space-y-4 transition-opacity duration-500 `}>
      <h3 className="text-lg font-medium text-gray-800">Récapitulatif de vos informations</h3>
      <p className="text-gray-600">Vérifiez vos données avant de valider.</p>
      <div className="space-y-4 border border-gray-200 rounded-md p-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700">Nom du restaurant</h4>
          <p className="text-gray-600">{restaurant.restaurantName || "Non renseigné"}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Adresse</h4>
          <p className="text-gray-600">{restaurant.restaurantAddress || "Non renseigné"}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Ville</h4>
          <p className="text-gray-600">{restaurant.restaurantCity || "Non renseigné"}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Position géographique</h4>
          <p className="text-gray-600">
            {restaurant?.restaurantPosition?.lat !== 0 && restaurant?.restaurantPosition?.lng !== 0
              ? `Lat: ${restaurant?.restaurantPosition?.lat}, Lng: ${restaurant?.restaurantPosition?.lng}`
              : "Non renseigné"}
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Numéro de téléphone</h4>
          <p className="text-gray-600">{restaurant.restaurantPhoneNumber || "Non renseigné"}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Logo de l'entreprise</h4>
          <p className="text-gray-600">{restaurant.restaurantLogo ? "Logo chargé" : "Non renseigné"}</p>
          {restaurant.restaurantLogo && (
            <img
              src={restaurant.restaurantLogo}
              alt="Logo de l'entreprise"
              className="mt-2 max-w-xs rounded-md"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                message.error("Impossible de charger le logo.");
              }}
            />
          )}
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Image de l'entreprise</h4>
          <p className="text-gray-600">{restaurant.restaurantImage ? "Image chargée" : "Non renseigné"}</p>
          {restaurant.restaurantImage && (
            <img
              src={restaurant.restaurantImage}
              alt="Image de l'entreprise"
              className="mt-2 max-w-xs rounded-md"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                message.error("Impossible de charger l'image de l'entreprise.");
              }}
            />
          )}
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Description</h4>
          <p className="text-gray-600">{restaurant.restaurantDescription || "Non renseigné"}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700">Horaires par défaut</h4>
          {(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const).map(
            (day) => (
              <div key={day} className="mt-2">
                <span className="capitalize">
                  {new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(
                    new Date(
                      2025,
                      0,
                      6 + ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].indexOf(day)
                    )
                  )}
                </span>
                <span className="ml-2 text-gray-600">
                  {(restaurant.restaurantDefaultOpeningHours?.[day] ?? []).length > 0
                    ? (restaurant.restaurantDefaultOpeningHours?.[day] ?? [])
                        .map((h) => `${h.start} - ${h.end}`)
                        .join(", ")
                    : "Non défini"}
                </span>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );

  // Render current step
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      case 6:
        return renderStep6();
      default:
        return null;
    }
  };

  // Button styles
  const buttonStyle = "flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-300";
  const primaryButtonStyle = `${buttonStyle} text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transform hover:scale-105`;
  const disabledButtonStyle = `${buttonStyle} text-white bg-orange-300 cursor-not-allowed`;
  const secondaryButtonStyle = `${buttonStyle} border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transform hover:scale-105`;

  // Loading screen while checking user
  if (isCheckingUser || userLoading) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="flex items-center justify-center w-full h-full">
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <div className="absolute w-full h-full border-4 border-orange-300 border-t-orange-500 rounded-full animate-spin"></div>
              <div
                className="absolute w-16 h-16 border-4 border-orange-200 border-b-orange-400 rounded-full animate-spin animate-pulse"
                style={{ animationDirection: "reverse" }}
              ></div>
              <div className="w-4 h-4 bg-orange-600 rounded-full animate-pulse"></div>
            </div>
            <div className="mt-6 text-center">
              <p className="text-orange-800 font-medium animate-pulse">Vérification des données...</p>
              <p className="text-gray-500 text-sm mt-1">Merci de patienter</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to login if no user
  if (!user) {
    navigate("/login", { replace: true });
    return null;
  }

  // Conditional rendering based on restaurantName
  if (user.restaurantName && user.restaurantName.trim().length > 0) {
    return <RestauDashBoard />;
  }

  // Success message
  if (success) {
    return (
      <div
        className="bg-gray-50 min-h-screen w-full flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80')",
          backgroundBlendMode: "overlay",
          backgroundColor: "rgba(255, 255, 255, 0.85)",
        }}
      >
        <div className="max-w-2xl w-full mx-4 mt-10 p-8 bg-white rounded-lg shadow-xl bg-opacity-95">
          <MarketplaceLogo />
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 animate-bounce">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">Restaurant ajouté avec succès!</h2>
            <p className="mt-3 text-lg text-gray-600">
              Merci d'avoir ajouté votre restaurant à notre marketplace. Les clients pourront bientôt le
              découvrir!
            </p>
            <div className="mt-8 flex justify-center space-x-4">
              <button type="button" onClick={() => window.location.reload()} className={primaryButtonStyle}>
                Aller au tableau de bord
              </button>
              <button type="button" onClick={goToHome} className={secondaryButtonStyle}>
                <Home className="mr-2 h-4 w-4" /> Retour à l'accueil
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main form
  return (
    <div
      className="bg-gray-50 min-h-screen w-full flex flex-col items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80')",
        backgroundBlendMode: "overlay",
        backgroundColor: "rgba(255, 255, 255, 0.85)",
      }}
    >
      <button
        onClick={goToHome}
        className="fixed top-4 left-4 bg-white p-2 rounded-full shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-110 z-10"
        aria-label="Retour à l'accueil"
      >
        <Home className="h-6 w-6 text-orange-500" />
      </button>

      <div className="max-w-4xl w-full mx-4 my-8 p-8 bg-white rounded-xl shadow-xl bg-opacity-95 ">
        <MarketplaceLogo />
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800">Ajoutez votre restaurant</h2>
          <p className="text-xl text-gray-600 mt-3">Rejoignez notre marketplace et augmentez votre visibilité</p>
        </div>

        <div className="mb-8">
          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block py-1 px-3 uppercase rounded-full text-orange-600 bg-orange-200">
                  Étape {currentStep} sur 6
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-orange-600">
                  {Math.round(progress)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-orange-100">
              <div
                style={{ width: `${progress}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-orange-500 transition-all duration-500 ease-in-out"
              ></div>
            </div>
          </div>
        </div>

        <div className="flex justify-between mb-8">
          {[1, 2, 3, 4, 5, 6].map((step) => {
            const stepKey = step === 5 ? "hours" : step === 6 ? "recap" : (`step${step}` as keyof Steps);
            const isCompleted = completed[stepKey];
            const isCurrent = currentStep === step;

            return (
              <div
                key={step}
                className={`flex flex-col items-center ${
                  isCurrent ? "text-orange-500" : isCompleted ? "text-green-500" : "text-gray-400"
                }`}
              >
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                    isCurrent
                      ? "border-orange-500 bg-orange-100 animate-pulse"
                      : isCompleted
                      ? "border-green-500 bg-green-100"
                      : "border-gray-300"
                  }`}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : <span className="text-lg">{step}</span>}
                </div>
                <span className={`text-sm mt-2 font-medium ${isCurrent ? "font-bold" : ""}`}>
                  {step === 1
                    ? "Infos"
                    : step === 2
                    ? "Adresse"
                    : step === 3
                    ? "Contact"
                    : step === 4
                    ? "Détails"
                    : step === 5
                    ? "Horaires"
                    : "Récap"}
                </span>
              </div>
            );
          })}
        </div>

        <form className="space-y-6">
          {renderCurrentStep()}

          <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={prevStep}
              className={`${currentStep === 1 ? "invisible" : secondaryButtonStyle}`}
            >
              <ChevronLeft className="mr-1 h-4 w-4" /> Précédent
            </button>

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!validateStep(currentStep)}
                className={validateStep(currentStep) ? primaryButtonStyle : disabledButtonStyle}
              >
                Suivant <ChevronRight className="ml-1 h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={(e) => handleSubmit(e)}
                type="button"
                disabled={loading}
                className={loading ? disabledButtonStyle : primaryButtonStyle}
              >
                {loading ? "Envoi en cours..." : "Valider les données"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}