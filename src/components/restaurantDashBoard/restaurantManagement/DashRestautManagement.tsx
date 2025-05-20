import { useEffect, useState } from "react";
import GeneralForm from "./GeneralForm";
import MapView from "./MapView";
import HoursForm from "./HoursForm";
import SummaryCard from "./SummaryCard";
import Header from "./Header";
import Notification from "./Notification";
import { Restaurant } from "../../../store/useRestaurantStore";
import useAuthStore, { User } from "../../../store/authStore";
import useUser from "../../../hooks/useUser";
import { Loader2 } from "lucide-react";

export interface NotificationType {
  type: "success" | "error";
  message: string;
}

// Constants
export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
export const DAYS_FR: Record<string, string> = {
  monday: "Lundi",
  tuesday: "Mardi",
  wednesday: "Mercredi",
  thursday: "Jeudi",
  friday: "Vendredi",
  saturday: "Samedi",
  sunday: "Dimanche",
};

export const COLORS = {
  primary: "#F97316", // Orange
  secondary: "#1F2937", // Gris foncé
  background: "#F3F4F6", // Gris clair
  text: "#111827", // Noir
  success: "#10B981",
  error: "#EF4444",
  blue: "#3B82F6", // Bleu pour les bordures
};

export default function RestaurantManagement({ activeTab }: { activeTab: "general" | "hours" }) {
  const { user } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [notification, setNotification] = useState<NotificationType | null>(null);
  const [, setIsSaving] = useState(false);
  const { updateUser } = useUser();

  useEffect(() => {
    if (user?.role === "restaurant") {
      setRestaurant(user as unknown as Restaurant);
    }
  }, [user]);

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2">Chargement...</span>
      </div>
    );
  }

  // Gestion des changements généraux
  const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRestaurant((prev) => ({
      ...prev,
      [name]: value,
    } as Restaurant));
  };

  // Gestion des changements de fichiers (images)
  const handleFileChange = (name: string, value: string) => {
    setRestaurant((prev) => ({
      ...prev,
      [name]: value,
    } as Restaurant));
  };

  // Gestion des changements de position
  const handlePositionChange = async (lat: number, lng: number) => {
    setIsSaving(true);
    try {
      const updatedRestaurant = {
        ...restaurant,
        restaurantPosition: { lat, lng },
      } as Restaurant;
      setRestaurant(updatedRestaurant);
      await updateUser(restaurant.id as string, updatedRestaurant as unknown as User);
      setNotification({
        type: "success",
        message: "Position mise à jour avec succès !",
      });
    } catch (error) {
      setNotification({
        type: "error",
        message: "Erreur lors de la mise à jour de la position.",
      });
    } finally {
      setIsSaving(false);
      setTimeout(() => setNotification(null), 3000);
    }
  };


  // Changer l'état d'ouverture
  const toggleOpenStatus = () => {
    setRestaurant((prev) => ({
      ...prev,
      isOpen: !prev?.isOpen,
    } as Restaurant));
  };

  // Sauvegarder les modifications
 const handleSave = async () => {

  try {
    await updateUser(restaurant.id as string, restaurant as unknown as  User);
 
  } catch (error) {

    setNotification({
      type: "error",
      message: "Erreur lors de la sauvegarde des informations.",
    });
  } finally {
    setIsSaving(false);
    setTimeout(() => setNotification(null), 3000);
  }
};

 
  return (
    <div className="min-h-screen bg-gray-100 flex">
      <main className="flex-1 p-8">
        <Header restaurant={restaurant} toggleOpenStatus={toggleOpenStatus} />
        <Notification notification={notification} setNotification={setNotification} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {activeTab === "general" && (
              <>
                <GeneralForm
                  restaurant={restaurant}
                  handleGeneralChange={handleGeneralChange}
                  handleFileChange={handleFileChange}
                  handleSave={handleSave}
                />
                <MapView
                  position={restaurant.restaurantPosition as { lat: number; lng: number }}
                  onPositionChange={handlePositionChange}
                />
              </>
            )}
            {activeTab === "hours" && (
              <HoursForm
                restaurant={restaurant}
                // resetHours={() => {}}
                onSave={handleSave}
              />
            )}
          </div>
          <SummaryCard restaurant={restaurant} />
        </div>
      </main>
    </div>
  );
}