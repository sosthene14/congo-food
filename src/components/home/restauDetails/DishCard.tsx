import { useState } from "react";
import { ChevronUp, ChevronDown, Clock, Award } from "lucide-react";
import { Dish } from "../../../types/dish";
import PriceSelectorModal from "./PriceSelectorModal";
import { Modal } from "antd";
import toast from "react-hot-toast";
import { CartItem } from "../../../hooks/useOrder";

interface DishCardProps {
  dish: Dish;
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
}

const DishCard = ({ dish, cart, setCart }: DishCardProps) => {
  const [expandedCustomizations, setExpandedCustomizations] = useState<boolean>(false);
  const [selectedCustomizations, setSelectedCustomizations] = useState<{ [key: string]: string }>({});
  const [isPriceModalOpen, setIsPriceModalOpen] = useState<boolean>(false);

  const toggleCustomization = () => {
    setExpandedCustomizations(!expandedCustomizations);
  };

  const handleCustomizationChange = (optionId: string, choiceId: string) => {
    setSelectedCustomizations((prev) => ({ ...prev, [optionId]: choiceId }));
  };

  const handleAddToCart = () => {
    if (dish?.multiPrice?.length) {
      setIsPriceModalOpen(true);
    } else {
      addToCart(dish?.price ?? 0);
    }
  };

  const addToCart = (selectedPrice: number, quantity: number = 1) => {
    const existingItemIndex = cart.findIndex(
      (item) =>
        item?.id === dish?.id &&
        JSON.stringify(item?.customizations) === JSON.stringify(selectedCustomizations) &&
        item?.selectedPrice === selectedPrice
    );

    if (existingItemIndex >= 0) {
      const newCart = [...cart];
      newCart[existingItemIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([
        ...cart,
        { ...dish, quantity, customizations: { ...selectedCustomizations }, selectedPrice } as unknown as CartItem,
      ]);
    }
    toast.success("Ajouté avec succès");
    setIsPriceModalOpen(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all hover:shadow-lg">
      <div className="flex flex-col md:flex-row">
        <div className="md:w-1/4 h-56 md:h-auto relative">
          <img
            src={dish?.imageUrl ?? "/api/placeholder/300/300"}
            alt={dish?.name}
            className="w-full h-full object-cover"
          />
          {!dish?.isAvailable && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
              <span className="px-4 py-2 bg-red-500 text-white font-medium rounded-lg">
                Indisponible
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 p-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-800">{dish?.name}</h3>
              
              <div className="flex flex-wrap gap-2 mt-2">
                {dish?.certifications && dish?.certifications?.length > 0 && 
                  dish.certifications.map((cert) => (
                    <span
                      key={cert}
                      className="inline-flex items-center px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium"
                    >
                      <Award className="w-3 h-3 mr-1" />
                      {cert}
                    </span>
                  ))
                }
                {dish?.preparationTime && (
                  <span className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                    <Clock className="w-3 h-3 mr-1" />
                    {dish.preparationTime} min
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 mt-3 text-sm leading-relaxed">{dish?.description}</p>
            </div>
            <div className="flex flex-col items-end">
              <div className="text-xl font-bold text-orange-500">
                {dish?.multiPrice && dish?.multiPrice?.length > 0
                  ? `${dish.multiPrice[0]?.price?.toFixed(2)}XOF - ${dish.multiPrice[
                      dish.multiPrice.length - 1
                    ]?.price?.toFixed(2)}XOF`
                  : `${dish?.price?.toFixed(2)}XOF`}
              </div>
            </div>
          </div>
          
          {dish?.customizationOptions && dish?.customizationOptions?.length > 0 && (
            <div className="mt-4">
              <button
                className="flex items-center text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
                onClick={toggleCustomization}
              >
                Personnaliser
                {expandedCustomizations ? (
                  <ChevronUp className="h-5 w-5 ml-2" />
                ) : (
                  <ChevronDown className="h-5 w-5 ml-2" />
                )}
              </button>
              
              {expandedCustomizations && (
                <div className="mt-4 space-y-4 border-t border-gray-100 pt-4 animate-fadeIn">
                  {dish.customizationOptions.map((option) => (
                    <div key={option?.id} className="space-y-2">
                      <p className="text-sm font-medium">
                        {option?.name} {option?.isRequired && <span className="text-red-500">*</span>}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {option?.options?.map((choice) => (
                          <button
                            key={choice?.id}
                            className={`px-4 py-2 text-sm rounded-full border transition-all ${
                              selectedCustomizations[option.id] === choice.id
                                ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                                : "border-gray-200 hover:bg-gray-50"
                            }`}
                            onClick={() => handleCustomizationChange(option.id, choice.id)}
                          >
                            {choice?.name} {choice?.price ? `(+${choice.price.toFixed(2)}XOF)` : ""}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <div className="mt-6 flex justify-end">
            {dish?.isAvailable && (
              <button
                className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 hover:shadow-md"
                onClick={handleAddToCart}
                disabled={!dish?.isAvailable}
              >
                Ajouter au panier
              </button>
            )}
          </div>
        </div>
      </div>
      
      <Modal 
        okButtonProps={{
          style:{
            display:'none'
          }
        }} 
        onClose={() => setIsPriceModalOpen(false)}
        onCancel={() => setIsPriceModalOpen(false)}
        open={isPriceModalOpen}
        className="custom-modal"
      >
        <PriceSelectorModal
          dish={dish}
          customizations={selectedCustomizations}
          onAddToCart={addToCart}
          onClose={() => setIsPriceModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default DishCard;