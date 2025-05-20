import { motion } from "framer-motion";
import { ArrowUpDown } from "lucide-react";
import Select from "react-select";

interface SortOptionsProps {
  sortOption: string;
  setSortOption: (option: string) => void;
}

export const SortOptions = ({ sortOption, setSortOption }: SortOptionsProps) => {
  // Options for sorting
  const sortOptions = [
    { value: "name-asc", label: "Nom (A-Z)" },
    { value: "name-desc", label: "Nom (Z-A)" },
    { value: "price-asc", label: "Prix (croissant)" },
    { value: "price-desc", label: "Prix (décroissant)" },

    { value: "popularity-desc", label: "Popularité" },
  ];

  // Custom styles for react-select
  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      border: "1px solid #d1d5db",
      borderRadius: "0.5rem",
      padding: "0.25rem 0.5rem",
      boxShadow: state.isFocused ? "0 0 0 2px #ef4444" : "none",
      "&:hover": {
        borderColor: "#ef4444",
      },
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: "0.5rem",
      overflow: "hidden",
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#fef2f2" : state.isFocused ? "#fef2f2" : "white",
      color: state.isSelected ? "#dc2626" : "#374151",
      "&:hover": {
        backgroundColor: "#fef2f2",
      },
      fontSize: "0.875rem",
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: "#374151",
    }),
  };

  return (
    <motion.div
      className="relative w-full"
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Select
        options={sortOptions}
        value={sortOptions.find((option) => option.value === sortOption)}
        onChange={(option) => option && setSortOption(option.value)}
        styles={customStyles}
        placeholder="Trier par..."
        components={{
          DropdownIndicator: () => (
            <div className="px-2">
              <ArrowUpDown size={16} className="text-gray-400" />
            </div>
          ),
        }}
      />
    </motion.div>
  );
};