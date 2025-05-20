import { useState } from "react";
import { X } from "lucide-react";
import Select from "react-select";
import { Dish } from "../../../types/dish";

interface PriceSelectorModalProps {
  dish: Dish;
  customizations: { [key: string]: string };
  onAddToCart: (selectedPrice: number, quantity: number) => void;
  onClose: () => void;
}

const PriceSelectorModal = ({ dish, customizations, onAddToCart, onClose }: PriceSelectorModalProps) => {
  const [selectedPrice, setSelectedPrice] = useState<number>(dish?.multiPrice?.[0]?.price ?? 0);
  const [quantity, setQuantity] = useState<number>(1);

  // Format options for React Select
  const priceOptions = dish?.multiPrice?.map((priceOption) => ({
    value: priceOption.price,
    label: `${priceOption.name} - ${priceOption.price.toFixed(2)}XAF`,
  }));

  const handleAdd = () => {
    onAddToCart(selectedPrice, quantity);
  };

  return (
    <div>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{dish?.name}</h2>
          <button onClick={onClose}>
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Sélectionner une option</label>
            <Select
              options={priceOptions}
              value={priceOptions?.find((option) => option.value === selectedPrice)}
              onChange={(selectedOption) => setSelectedPrice(selectedOption?.value ?? dish?.multiPrice?.[0]?.price)}
              className="w-full"
              classNamePrefix="react-select"
              styles={{
                control: (base) => ({
                  ...base,
                  border: "1px solid #e5e7eb",
                  borderRadius: "9999px",
                  padding: "0.5rem",
                  "&:hover": {
                    borderColor: "#e5e7eb",
                  },
                  boxShadow: "none",
                }),
                option: (base, state) => ({
                  ...base,
                  backgroundColor: state.isSelected ? "#f97316" : "white",
                  color: state.isSelected ? "white" : "black",
                  "&:hover": {
                    backgroundColor: state.isSelected ? "#f97316" : "#f3f4f6",
                  },
                }),
              }}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Quantité</label>
            <div className="flex items-center border border-gray-200 rounded-full">
              <button
                className="px-4 py-2 text-gray-500 hover:bg-gray-100"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>
              <span className="px-4">{quantity}</span>
              <button
                className="px-4 py-2 text-gray-500 hover:bg-gray-100"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </div>
          </div>
        </div>
        <button
          className="w-full mt-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition"
          onClick={handleAdd}
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
};

export default PriceSelectorModal;