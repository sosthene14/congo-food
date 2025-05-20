import { Modal } from 'antd';
import { useState, useMemo } from 'react';
import { Utensils } from 'lucide-react';
import { Dish } from '../../../types/dish';
import { DishDetailModal } from './DishDetailsModal'; // Adjust path as needed
import { useCategoryStore } from '../../../store/useCategoryStore';
import { useDishStore } from '../../../store/useDishStore';

interface NewDishesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewDishesModal = ({ isOpen, onClose }: NewDishesModalProps) => {
  const [isOpenDetails, setIsOpenDetails] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const { categories } = useCategoryStore();
  const { dishes } = useDishStore();

  // Filter dishes to show only those created within the last week
  const newDishes = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return dishes.filter((dish) => new Date(dish.createdAt) >= oneWeekAgo);
  }, [dishes]);

  // Format price display for single or multi-price dishes
  const getPriceDisplay = (dish: Dish) => {
    if (dish.multiPrice && dish.multiPrice.length > 0) {
      const values = dish.multiPrice.map((p) => p.price);
      const minPrice = Math.min(...values);
      const maxPrice = Math.max(...values);
      return minPrice === maxPrice
        ? `${minPrice.toFixed(2)} XOF`
        : `${minPrice.toFixed(2)} - ${maxPrice.toFixed(2)} XOF`;
    }
    return dish.price && dish.price > 0 ? `${dish.price.toFixed(2)} XOF` : 'Prix non défini';
  };

  return (
    <>
      <Modal
        title="Nouveaux plats de la semaine"
        open={isOpen}
        onCancel={onClose}
        footer={null}
        width={600}
        centered
      >
        <div className="max-h-[60vh] overflow-y-auto">
          {newDishes.length > 0 ? (
            <div className="space-y-4">
              {newDishes.map((dish) => (
                <div
                  onClick={() => {
                    setSelectedDish(dish);
                    setIsOpenDetails(true);
                  }}
                  key={dish.id}
                  className="flex cursor-pointer items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50"
                >
                  {dish.imageUrl ? (
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-12 h-12 rounded-md object-cover mr-3"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center mr-3">
                      <Utensils className="text-gray-500" size={24} />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-800">{dish.name}</h4>
                    <div className="flex items-center mt-1">
                      <span className="text-xs text-gray-600 mr-2">
                        {getPriceDisplay(dish)}
                        {dish.multiPrice && dish.multiPrice.length > 1 && (
                          <span className="ml-1 text-xs text-gray-500">(Plusieurs prix)</span>
                        )}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-800 rounded px-2 py-1">
                        {categories.find((cat) => cat.id === dish.categoryId)?.name ||
                          'Sans catégorie'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              Aucun nouveau plat ajouté cette semaine.
            </div>
          )}
        </div>
      </Modal>

      {selectedDish && (
        <DishDetailModal
          isOpen={isOpenDetails}
          onClose={() => {
            setIsOpenDetails(false);
            setSelectedDish(null);
          }}
          dish={selectedDish}
        />
      )}
    </>
  );
};