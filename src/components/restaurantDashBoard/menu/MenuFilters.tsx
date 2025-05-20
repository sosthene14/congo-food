// import { motion } from "framer-motion";
// import { Search, Filter } from "lucide-react";
// import Select from "react-select";
// import { MenuType } from "../../../common/types";
// import { getMenuTypeName } from "../../../common/utils";

// interface MenuFiltersProps {
//   searchTerm: string;
//   setSearchTerm: (value: string) => void;
//   selectedMenuType: string | null;
//   setSelectedMenuType: (value: string | null) => void;
//   selectedActiveFilter: string | null; // Nouveau prop pour filtrer par état actif/inactif
//   setSelectedActiveFilter: (value: string | null) => void; // Nouveau prop pour gérer le filtre
//   activeFilterCount: number;
// }



// const getInputClasses = () =>
//   "mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors";

// const customSelectStyles = {
//   control: (provided: any, state: any) => ({
//     ...provided,
//     border: state.isFocused ? "1px solid #ef4444" : "1px solid #d1d5db",
//     borderRadius: "0.5rem",
//     padding: "0.25rem 0.5rem",
//     boxShadow: state.isFocused ? "0 0 0 2px #fecaca" : "none",
//     "&:hover": {
//       borderColor: "#ef4444",
//     },
//     fontSize: "0.875rem",
//     lineHeight: "1.25rem",
//   }),
//   menu: (provided: any) => ({
//     ...provided,
//     borderRadius: "0.5rem",
//     overflow: "hidden",
//     zIndex: 10,
//   }),
//   option: (provided: any, state: any) => ({
//     ...provided,
//     backgroundColor: state.isSelected ? "#fef2f2" : state.isFocused ? "#fef2f2" : "white",
//     color: state.isSelected ? "#dc2626" : "#374151",
//     "&:hover": {
//       backgroundColor: "#fef2f2",
//     },
//     fontSize: "0.875rem",
//   }),
//   singleValue: (provided: any) => ({
//     ...provided,
//     color: "#374151",
//   }),
//   placeholder: (provided: any) => ({
//     ...provided,
//     color: "#9ca3af",
//   }),
// };

// export const MenuFilters = ({
//   searchTerm,
//   setSearchTerm,
//   selectedMenuType,
//   setSelectedMenuType,
//   selectedActiveFilter,
//   setSelectedActiveFilter,
//   activeFilterCount,
// }: MenuFiltersProps) => {
//   const menuTypeOptions = [
//     { value: "", label: "Tous les types" },
//     ...Object.values(MenuType).map((type) => ({
//       value: type,
//       label: getMenuTypeName(type),
//     })),
//   ];

//   const activeFilterOptions = [
//     { value: "", label: "Tous les états" },
//     { value: "active", label: "Actifs" },
//     { value: "inactive", label: "Inactifs" },
//   ];

//   return (
//     <motion.div className="bg-white rounded-xl p-6">
//       <div className="flex justify-between items-center mb-4">
//         <div className="flex items-center">
//           <Filter size={18} className="mr-2 text-gray-600" />
//           <span className="text-sm font-medium text-gray-700">Filtres</span>
//           {activeFilterCount > 0 && (
//             <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
//               {activeFilterCount}
//             </span>
//           )}
//         </div>
//       </div>
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">Recherche</label>
//           <div className="relative">
//             <input
//               type="text"
//               placeholder="Rechercher un menu..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className={getInputClasses()}
//             />
//             <Search size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//           </div>
//         </div>
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">Type de menu</label>
//           <Select
//             options={menuTypeOptions}
//             value={menuTypeOptions.find((option) => option.value === selectedMenuType) || menuTypeOptions[0]}
//             onChange={(option) => setSelectedMenuType(option?.value || null)}
//             styles={customSelectStyles}
//             placeholder="Sélectionner un type"
//             isSearchable={false}
//           />
//         </div>
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">État du menu</label>
//           <Select
//             options={activeFilterOptions}
//             value={activeFilterOptions.find((option) => option.value === selectedActiveFilter) || activeFilterOptions[0]}
//             onChange={(option) => setSelectedActiveFilter(option?.value || null)}
//             styles={customSelectStyles}
//             placeholder="Sélectionner un état"
//             isSearchable={false}
//           />
//         </div>
//       </div>
//       {activeFilterCount > 0 && (
//         <motion.button
//           className="mt-4 text-red-600 hover:text-red-800 text-sm"
//           whileHover={{ scale: 1.02 }}
//           whileTap={{ scale: 0.98 }}
//           onClick={() => {
//             setSearchTerm("");
//             setSelectedMenuType(null);
//             setSelectedActiveFilter(null);
//           }}
//         >
//           Réinitialiser les filtres
//         </motion.button>
//       )}
//     </motion.div>
//   );
// };