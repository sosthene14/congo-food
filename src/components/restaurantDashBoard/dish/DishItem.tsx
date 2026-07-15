import { useState } from "react";
import { motion } from "framer-motion";
import { message, Switch, Modal, Select, Tooltip } from "antd";
import { Star, Clock, ChevronDown, CheckCircle, Hourglass } from "lucide-react"; // Added CheckCircle and Hourglass
import { DishDetailModal } from "./DishDetailsModal";
import { useDishStore } from "../../../store/useDishStore";
import { useCategoryStore } from "../../../store/useCategoryStore";
import { Dish } from "../../../types/dish";

interface DishItemProps {
  index: number;
  mappedDish: Dish;
  viewMode?: string;
}

export const DishItem = ({ mappedDish, index }: DishItemProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [selectedPrice, setSelectedPrice] = useState(
    mappedDish?.multiPrice && mappedDish?.multiPrice?.length > 0 ? 0 : null
  );
  const { fetchDishes } = useDishStore();
  const { categories } = useCategoryStore();

  const reasonOptions = [
    { value: "out_of_stock", label: "Rupture de stock" },
    { value: "seasonal", label: "Saisonnier" },
    { value: "discontinued", label: "Discontinué" },
  ];

  const formatPrice = (price: number) => `${price.toFixed(2)} XOF`;
  const {updateDish} = useDishStore();

  const getCurrentPrice = () => {
    if (mappedDish?.multiPrice && mappedDish.multiPrice?.length > 0 && selectedPrice !== null) {
      return mappedDish.multiPrice[selectedPrice].price;
    }
    return mappedDish.price;
  };



  const toggleAvailability = async (checked: boolean) => {


    if (!checked) {
      setIsReasonModalOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      await updateDish(mappedDish.id, {...mappedDish,  isAvailable: checked });
      message.success(`Plat "${mappedDish.name}" marqué comme disponible.`);
      fetchDishes();
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la disponibilité :", error);
      message.error("Erreur lors de la mise à jour de la disponibilité.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReasonConfirm = async () => {
    if (!selectedReason) {
      message.error("Veuillez sélectionner une raison.");
      return;
    }

    setIsLoading(true);
    try {
      await updateDish(mappedDish.id, { ...mappedDish,isAvailable: false,reason: selectedReason });

      message.success(`Plat "${mappedDish.name}" marqué comme indisponible.`);
      fetchDishes();
      setIsReasonModalOpen(false);
      setSelectedReason(null);
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la disponibilité :", error);
      message.error("Erreur lors de la mise à jour de la disponibilité.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReasonCancel = () => {
    setIsReasonModalOpen(false);
    setSelectedReason(null);
  };

  const handleSwitchClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <>
      <motion.div
        key={mappedDish.id}
        className="bg-white w-full rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        layout
        transition={{ duration: 0.3, delay: index * 0.1 }}
      >
        
        <div
          onClick={() => setIsDetailsOpen(true)}
          className="cursor-pointer w-full mb-3 relative group"
        >
          <img
            src={mappedDish.imageUrl || "https://via.placeholder.com/400/200"}
            alt={mappedDish.name}
            className="w-full h-36 object-cover rounded-t-lg transition-transform duration-300 group-hover:scale-105"
          />
          {!mappedDish.isAvailable && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
              <span className="text-white font-medium text-lg">Indisponible</span>
            </div>
          )}
          {mappedDish?.averageRating && mappedDish.averageRating > 0 && (
            <div className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full px-2 py-1 flex items-center">
              <Star size={16} className="text-yellow-500 fill-yellow-500" />
              <span className="ml-1 text-sm font-medium">{ mappedDish?.averageRating && mappedDish.averageRating.toFixed(1)}</span>
            </div>
          )}
          <span className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-3 py-1 rounded-full shadow-md">
            {categories?.find((i) => i.id === mappedDish.categoryId)?.name || "Autre"}
          </span>
          <div
            className="absolute top-2 right-12 flex items-center bg-white bg-opacity-90 rounded-full px-2 py-1"
            onClick={handleSwitchClick}
          >
            <Switch
              checked={mappedDish.isAvailable}
              onChange={(checked) => toggleAvailability(checked)}
              disabled={isLoading}
              size="small"
            />
            <span
              className={`text-xs ml-2 rounded px-2 py-1 ${
                mappedDish.isAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {mappedDish.isAvailable ? "Disponible" : "Indisponible"}
            </span>
          </div>
        </div>
        <div className="p-3 flex-1 flex flex-col">
          <div className="flex justify-between items-start">
            <div className="flex items-center">
              <h3
                onClick={() => setIsDetailsOpen(true)}
                className="font-semibold text-lg text-gray-800 cursor-pointer hover:text-red-600 transition-colors"
              >
                {mappedDish.name}
              </h3>
          
            </div>
            <div className="text-lg font-bold text-red-600">{formatPrice(getCurrentPrice())}</div>
          </div>
          {mappedDish.preparationTime && (
            <div className="mt-1 flex items-center">
              <Clock size={14} className="text-gray-500" />
              <span className="ml-1 text-sm text-gray-500">{mappedDish.preparationTime} min</span>
            </div>
          )}
          <div className="mt-2 flex items-center">
            <p className="text-sm text-gray-600 text-red-500">Validé</p>

<Tooltip title={mappedDish.isValided ? "Validé par l'admin" : "En attente de validation par l'admin"}>
  <span className="ml-2 cursor-pointer">
    {mappedDish.isValided ? (
      <CheckCircle size={16} className="text-green-600" />
    ) : (
      <Hourglass size={16} className="text-gray-500" />
    )}
  </span>
</Tooltip>

          </div>
              {/* Validation Status Indicator */}
             
          <p className={`text-sm text-gray-600 mt-2 ${!expanded && "line-clamp-2"}`}>
            {mappedDish.description}
          </p>
          {mappedDish.description && mappedDish.description.length > 100 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-1 text-sm text-blue-600 flex items-center"
            >
              {expanded ? "Voir moins" : "Voir plus"}
              <ChevronDown size={16} className={`ml-1 transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          )}
          {mappedDish.multiPrice && mappedDish.multiPrice.length > 0 && (
            <div className="mt-3">
              <div className="text-sm font-medium text-gray-700 mb-1">Options :</div>
              <div className="flex flex-wrap gap-2">
                {mappedDish.multiPrice.map((option, index) => (
                  <button
                    key={index}
                    className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                      selectedPrice === index
                        ? "bg-red-600 text-white border-red-600"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                    }`}
                    onClick={() => setSelectedPrice(index)}
                  >
                    {option.name} - {formatPrice(option.price)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            onClick={() => setIsDetailsOpen(true)}
            className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium w-full mt-3 transition-colors duration-300"
          >
            Détails
          </button>
        </div>
        <div className="border-t border-gray-100 px-3 py-2 bg-gray-50">
          <div className="flex items-center">
            {mappedDish.restaurantImageUrl ? (
              <img
                src={mappedDish.restaurantImageUrl}
                alt={mappedDish.restaurantName}
                className="w-8 h-8 rounded-full object-cover mr-2"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-300 mr-2 flex items-center justify-center">
                <span className="text-xs font-medium">
                  {mappedDish.restaurantName?.charAt(0) || "R"}
                </span>
              </div>
            )}
            <div>
              <h4 className="text-sm font-medium text-gray-800">{mappedDish.restaurantName}</h4>
              <div className="flex items-center">
                {mappedDish.restaurantRating && mappedDish.restaurantRating > 0 && (
                  <>
                    <Star size={12} className="text-yellow-500 fill-yellow-500" />
                    <span className="ml-1 text-xs text-gray-600">
                      {mappedDish.restaurantRating.toFixed(1)}
                    </span>
                    <span className="mx-1 text-gray-300">•</span>
                  </>
                )}
                <span className="text-xs text-gray-600 truncate max-w-xs">
                  {mappedDish.restaurantAddress}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <Modal
        title={`Marquer "${mappedDish.name}" comme indisponible`}
        open={isReasonModalOpen}
        onOk={handleReasonConfirm}
        onCancel={handleReasonCancel}
        okText="Confirmer"
        cancelText="Annuler"
        okButtonProps={{ loading: isLoading }}
      >
        <p>Raison pour laquelle vous marquez ce plat comme indisponible :</p>
        <Select
          style={{ width: "100%", marginTop: 8 }}
          placeholder="Sélectionnez une raison"
          value={selectedReason}
          onChange={setSelectedReason}
          options={reasonOptions}
        />
      </Modal>

      <DishDetailModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        dish={mappedDish}
      />
    </>
  );
};