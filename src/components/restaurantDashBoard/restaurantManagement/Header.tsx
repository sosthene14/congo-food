import { useState } from "react";
import { Popconfirm, Button, Badge, Tooltip } from "antd";
import { ClockCircleOutlined, ShopOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import useUser from "../../../hooks/useUser";
import { Restaurant } from "../../../store/useRestaurantStore";

interface HeaderProps {
  restaurant: Restaurant;
  toggleOpenStatus: () => void;
}

export default function Header({ restaurant, toggleOpenStatus }: HeaderProps) {
  const { updateUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      const updatedRestaurant = {
        ...restaurant,
        isOpen: !restaurant.isOpen,
      };
      await updateUser(updatedRestaurant.id, updatedRestaurant);
      toggleOpenStatus();
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <header className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        {/* Restaurant Info Section */}
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <ShopOutlined className="mr-2 text-blue-600" /> 
            {restaurant.restaurantName || "Restaurant"}
          </h1>
          
          <div className="flex items-center mt-2 space-x-2">
            <Tooltip title="Dernière mise à jour" placement="bottom">
              <div className="flex items-center text-gray-500 text-sm">
                <ClockCircleOutlined className="mr-1" />
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </Tooltip>

            <Badge 
              status={restaurant.isOpen ? "success" : "error"} 
              text={
                <span className="font-medium">
                  {restaurant.isOpen ? "Ouvert" : "Fermé"}
                </span>
              } 
            />
          </div>
        </div>

        {/* Actions Section */}
        <div className="flex items-center space-x-3">
          {/* Afficher un indicateur visuel de statut avec animation */}
          <div className="hidden md:flex items-center">
            <div className={`w-3 h-3 rounded-full mr-2 ${restaurant.isOpen ? "bg-green-500" : "bg-red-500"} ${restaurant.isOpen ? "animate-pulse" : ""}`}></div>
            <span className={`font-medium ${restaurant.isOpen ? "text-green-600" : "text-red-600"}`}>
              Statut actuel: {restaurant.isOpen ? "Ouvert aux commandes" : "Fermé aux commandes"}
            </span>
          </div>

          <Popconfirm
            title={
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  {restaurant.isOpen ? 
                    <CloseCircleOutlined style={{ fontSize: '24px', color: '#dc2626' }} /> : 
                    <CheckCircleOutlined style={{ fontSize: '24px', color: '#16a34a' }} />
                  }
                </div>
                <div>Voulez-vous marquer le restaurant comme</div>
                <div className="font-bold">{restaurant.isOpen ? "FERMÉ" : "OUVERT"} ?</div>
              </div>
            }
            description="Cette action sera immédiatement visible sur la page d'accueil."
            onConfirm={handleConfirm}
            okText="Confirmer"
            cancelText="Annuler"
            placement="bottomRight"
            okButtonProps={{ 
              style: { 
                backgroundColor: restaurant.isOpen ? "#dc2626" : "#16a34a",
                borderColor: "transparent" 
              } 
            }}
          >
            <Button
              type="primary"
              danger={restaurant.isOpen}
              loading={isLoading}
              icon={restaurant.isOpen ? <CloseCircleOutlined /> : <CheckCircleOutlined />}
              className="px-6 py-3 h-auto flex items-center"
              style={{ 
                backgroundColor: restaurant.isOpen ? "#dc2626" : "#16a34a", 
                borderColor: "transparent",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
              }}
              size="large"
            >
              {restaurant.isOpen ? "Fermer le restaurant" : "Ouvrir le restaurant"}
            </Button>
          </Popconfirm>
        </div>
      </div>
      
      {/* Séparateur avec dégradé */}
      <div className="mt-6 h-1 w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full"></div>
    </header>
  );
}