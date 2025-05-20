// import { motion, AnimatePresence } from "framer-motion";
// import {  useState } from "react";
// import {
//   AlertTriangle,
//   Search,
//   SlidersHorizontal,
//   BarChart3,
//   ChevronDown,
//   ChevronUp,
//   History,
// } from "lucide-react";
// import Select, { ActionMeta, GroupBase, PropsValue, SingleValue } from "react-select";
// import { useDishStore } from "../../../store/dishStore";
// import { useIngredientStore } from "../../../store/ingredientsStore";
// import { IngredientCharts } from "./IngredientChart";
// import { StockUpdateModal } from "./StockUpdateModal";
// import { InventoryItem, InventoryItemType, InventoryUnit, Option } from "../../../common/inventory";
// import { convertToBaseUnit, getUnitType } from "../../../common/utils";
// import ProductTable from "./ingredientList";
// import { Collapse } from "antd";
// import { TransactionHistory } from "./IngredientTransaction";





// const { Panel } = Collapse;

// const itemTypeOptions = [
//   { value: "all", label: "Tous" },
//   { value: InventoryItemType.INGREDIENT, label: "Ingrédient" },
//   { value: InventoryItemType.PACKAGING, label: "Emballage" },
//   { value: InventoryItemType.UTENSIL, label: "Ustensile" },
//   { value: InventoryItemType.OTHER, label: "Autre" },
// ];

// const unitOptions = [
//   { value: "all", label: "Tous" },
//   { value: InventoryUnit.GRAM, label: "Gramme (g)" },
//   { value: InventoryUnit.KILOGRAM, label: "Kilogramme (kg)" },
//   { value: InventoryUnit.LITER, label: "Litre (l)" },
//   { value: InventoryUnit.MILLILITER, label: "Millilitre (ml)" },
//   { value: InventoryUnit.PIECE, label: "Pièce" },
//   { value: InventoryUnit.BOX, label: "Boîte" },
//   { value: InventoryUnit.PACKET, label: "Paquet" },
// ];

// const stockStatusOptions = [
//   { value: "all", label: "Tous" },
//   { value: "exhausted", label: "Épuisé" },
//   { value: "non-exhausted", label: "Non épuisé" },
// ];

// const tagOptions = [
//   { value: "all", label: "Tous" },
//   { value: "classique", label: "Classique" },
//   { value: "végétarien", label: "Végétarien" },
//   { value: "vegan", label: "Vegan" },
//   { value: "bio", label: "Bio" },
//   { value: "sans gluten", label: "Sans gluten" },
//   { value: "sans lactose", label: "Sans lactose" },
//   { value: "sans arachides", label: "Sans arachides" },
//   { value: "sans soja", label: "Sans soja" },
//   { value: "keto", label: "Keto" },
//   { value: "paleo", label: "Paleo" },
//   { value: "halal", label: "Halal" },
//   { value: "kosher", label: "Kosher" },
//   { value: "low-carb", label: "Low-carb" },
//   { value: "italien", label: "Italien" },
//   { value: "asiatique", label: "Asiatique" },
//   { value: "mexicain", label: "Mexicain" },
//   { value: "méditerranéen", label: "Méditerranéen" },
//   { value: "local", label: "Local" },
//   { value: "épicé", label: "Épicé" },
//   { value: "léger", label: "Léger" },
//   { value: "riche en protéines", label: "Riche en protéines" },
// ];

// const categoriesIngr = [
//   'Viandes',
//   'Poissons et fruits de mer',
//   'Volailles',
//   'Légumes',
//   'Fruits',
//   'Céréales et grains',
//   'Légumineuses',
//   'Produits laitiers',
//   'Œufs',
//   'Huiles et matières grasses',
//   'Herbes et épices',
//   'Sauces et condiments',
//   'Noix et graines',
//   'Produits de boulangerie',
//   'Sucres et édulcorants',
//   'Boissons',
//   'Produits transformés',
//   'Tubercules et racines',
//   'Champignons',
//   'Algues',
//   'Produits sans gluten',
//   'Produits végétariens/végans',
//   'Emballages alimentaires',
//   'Ustensiles de cuisine',
//   'Autres'
// ];

// const categoryOptions = [
//   { value: "all", label: "Tous" },
//   ...categoriesIngr.map((cat) => ({ value: cat, label: cat })),
// ];





// export const IngredientsPage = () => {
//   const [isStockModalOpen, setIsStockModalOpen] = useState(false);
//   const [selectedIngredient, setSelectedIngredient] = useState<string | null>(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [viewMode, setViewMode] = useState<"list" | "charts" | "history">("list");
//   const [sortField, ] = useState<"name" | "quantity" | "category">("name");
//   const [sortDirection, ] = useState<"asc" | "desc">("asc");
//   const [alertThreshold, setAlertThreshold] = useState(2);
//   const [selectedItemType, setSelectedItemType] = useState<InventoryItemType | "all">("all");
//   const [selectedUnit, setSelectedUnit] = useState<InventoryUnit | "all">("all");
//   const [selectedTag, setSelectedTag] = useState<string | "all">("all");
//   const [selectedCategory, setSelectedCategory] = useState<string | "all">("all");
//   const [selectedStockStatus, setSelectedStockStatus] = useState<"all" | "exhausted" | "non-exhausted">("all");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage] = useState(10);
//   const [isFilterCollapsed, setIsFilterCollapsed] = useState(false);

//   const { dishes } = useDishStore();
//   const { ingredients } = useIngredientStore();

//   const filteredIngredients = ingredients?.filter((ing: InventoryItem) => {
//     const matchesSearch =
//       ing?.name?.toLowerCase().includes(searchQuery?.toLowerCase()) ||
//       (ing?.description && ing?.description?.toLowerCase().includes(searchQuery?.toLowerCase()));
//     const matchesItemType = selectedItemType === "all" || ing.type === selectedItemType;
//     const matchesUnit = selectedUnit === "all" || ing.unit === selectedUnit;
//     const matchesTag = selectedTag === "all" || ing.tags?.includes(selectedTag);
//     const matchesCategory = selectedCategory === "all" || ing.category === selectedCategory;
//     const matchesStockStatus =
//       selectedStockStatus === "all" ||
//       (selectedStockStatus === "exhausted" && ing.quantity === 0) ||
//       (selectedStockStatus === "non-exhausted" && ing.quantity > 0);
//     return matchesSearch && matchesItemType && matchesUnit && matchesTag && matchesCategory && matchesStockStatus && ing.isActive;
//   }) || [];

//   const sortedIngredients = [...filteredIngredients].sort((a: InventoryItem, b: InventoryItem) => {
//     let comparison = 0;
//     if (sortField === "name") {
//       comparison = a?.name?.localeCompare(b.name);
//     } else if (sortField === "quantity") {
//       comparison = a?.quantity - b?.quantity;
//     } else if (sortField === "category") {
//       comparison = a?.category.localeCompare(b?.category);
//     }
//     return sortDirection === "asc" ? comparison : -comparison;
//   });

//   // Pagination logic
//   const totalPages = Math.ceil(sortedIngredients.length / itemsPerPage);

//   const lowStockIngredients = ingredients?.filter((ing: InventoryItem) => {
//     const matchesItemType = selectedItemType === "all" || ing.type === selectedItemType;
//     const matchesUnit = selectedUnit === "all" || ing.unit === selectedUnit;
//     const matchesTag = selectedTag === "all" || ing.tags?.includes(selectedTag);
//     const matchesCategory = selectedCategory === "all" || ing.category === selectedCategory;
//     const matchesStockStatus =
//       selectedStockStatus === "all" ||
//       (selectedStockStatus === "exhausted" && ing.quantity === 0) ||
//       (selectedStockStatus === "non-exhausted" && ing.quantity > 0);
//     const quantityInBase = convertToBaseUnit(ing.quantity, ing.unit);
//     const minQuantityInBase = convertToBaseUnit(ing.minQuantity || alertThreshold, ing.unit);
//     return (
//       matchesItemType &&
//       matchesUnit &&
//       matchesTag &&
//       matchesCategory &&
//       matchesStockStatus &&
//       quantityInBase <= minQuantityInBase &&
//       ing.isActive
//     );
//   }) || [];

//   const criticalStockIngredients = ingredients?.filter((ing: InventoryItem) => {
//     const matchesItemType = selectedItemType === "all" || ing.type === selectedItemType;
//     const matchesUnit = selectedUnit === "all" || ing.unit === selectedUnit;
//     const matchesTag = selectedTag === "all" || ing.tags?.includes(selectedTag);
//     const matchesCategory = selectedCategory === "all" || ing.category === selectedCategory;
//     const matchesStockStatus =
//       selectedStockStatus === "all" ||
//       (selectedStockStatus === "exhausted" && ing.quantity === 0) ||
//       (selectedStockStatus === "non-exhausted" && ing.quantity > 0);
//     const quantityInBase = convertToBaseUnit(ing.quantity, ing.unit);
//     return (
//       matchesItemType &&
//       matchesUnit &&
//       matchesTag &&
//       matchesCategory &&
//       matchesStockStatus &&
//       quantityInBase === 0 &&
//       ing.isActive
//     );
//   }) || [];

//   const unavailableDishes = dishes.filter((dish) =>
//     dish.ingredients.some((reqIng) => {
//       const ing = ingredients.find((i: InventoryItem) => i.name === reqIng.name);
//       if (!ing) return true;
//       const reqUnitType = reqIng.unitType || getUnitType(reqIng.unit);
//       const stockUnitType = ing.unitType || getUnitType(ing.unit);
//       if (reqUnitType !== stockUnitType) return true;
//       const requiredQuantityInBase = convertToBaseUnit(reqIng.quantity, reqIng.unit);
//       const availableQuantityInBase = convertToBaseUnit(ing.quantity, ing.unit);
//       return availableQuantityInBase < requiredQuantityInBase;
//     })
//   );



//   const handleItemTypeChange = (
//     newValue: SingleValue<Option<InventoryItemType | "all">>,
//     _actionMeta: ActionMeta<Option<InventoryItemType | "all">>
//   ) => {
//     const itemType = newValue ? newValue.value : "all";
//     setSelectedItemType(itemType);
//     setSelectedUnit("all");
//     setCurrentPage(1);
//   };

//   const handleUnitChange = (
//     newValue: SingleValue<Option<InventoryUnit | "all">>,
//     _actionMeta: ActionMeta<Option<InventoryUnit | "all">>
//   ) => {
//     const unit = newValue ? newValue.value : "all";
//     setSelectedUnit(unit);
//     setCurrentPage(1);
//   };

//   const handleTagChange = (
//     newValue: SingleValue<Option<string | "all">>,
//     _actionMeta: ActionMeta<Option<string | "all">>
//   ) => {
//     const tag = newValue ? newValue.value : "all";
//     setSelectedTag(tag);
//     setCurrentPage(1);
//   };

//   const handleCategoryChange = (
//     newValue: SingleValue<Option<string | "all">>,
//     _actionMeta: ActionMeta<Option<string | "all">>
//   ) => {
//     const category = newValue ? newValue.value : "all";
//     setSelectedCategory(category);
//     setCurrentPage(1);
//   };

//   const handleStockStatusChange = (
//     newValue: SingleValue<Option<"all" | "exhausted" | "non-exhausted">>,
//     _actionMeta: ActionMeta<Option<"all" | "exhausted" | "non-exhausted">>
//   ) => {
//     const stockStatus = newValue ? newValue.value : "all";
//     setSelectedStockStatus(stockStatus);
//     setCurrentPage(1);
//   };

//   const availableUnits = unitOptions.filter((unit) =>
//     selectedItemType === "all" || ingredients.some((ing: InventoryItem) => ing.unit === unit.value && ing.type === selectedItemType)
//   );

//   const customSelectStyles = {
//     control: (provided: any) => ({
//       ...provided,
//       borderColor: "#d1d5db",
//       borderRadius: "0.5rem",
//       padding: "0.25rem",
//       boxShadow: "none",
//       "&:hover": { borderColor: "#ef4444" },
//       "&:focus": { borderColor: "#ef4444", boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.5)" },
//     }),
//     option: (provided: any, state: any) => ({
//       ...provided,
//       backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
//       color: state.isSelected ? "white" : "#1f2937",
//       "&:hover": { backgroundColor: "#f3f4f6" },
//     }),
//     menu: (provided: any) => ({
//       ...provided,
//       borderRadius: "0.5rem",
//       boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
//     }),
//     singleValue: (provided: any) => ({
//       ...provided,
//       color: "#1f2937",
//     }),
//     placeholder: (provided: any) => ({
//       ...provided,
//       color: "#9ca3af",
//     }),
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="space-y-6"
//     >
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <h2 className="text-2xl font-bold text-gray-800">Gestion de l'inventaire</h2>
//           <p className="text-sm text-gray-500 mt-1">
//             {filteredIngredients.length} / {ingredients?.length} éléments
//           </p>
//         </div>
//         <div className="flex space-x-2">
//           <motion.button
//             className={`p-2 rounded-lg ${viewMode === "list" ? "bg-red-600 text-white" : "bg-gray-200"}`}
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//             onClick={() => setViewMode("list")}
//             title="Afficher la liste"
//           >
//             <SlidersHorizontal size={20} />
//           </motion.button>
//           <motion.button
//             className={`p-2 rounded-lg ${viewMode === "charts" ? "bg-red-600 text-white" : "bg-gray-200"}`}
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//             onClick={() => setViewMode("charts")}
//             title="Afficher les graphiques"
//           >
//             <BarChart3 size={20} />
//           </motion.button>
//           <motion.button
//             className={`p-2 rounded-lg ${viewMode === "history" ? "bg-red-600 text-white" : "bg-gray-200"}`}
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//             onClick={() => setViewMode("history")}
//             title="Afficher l'historique des transactions"
//           >
//             <History size={20} />
//           </motion.button>
//           <motion.button
//             className="px-4 py-2 bg-red-600 text-white rounded-lg shadow-sm"
//             whileHover={{ scale: 1.05, boxShadow: "0 4px 20px rgba(239, 68, 68, 0.3)" }}
//             whileTap={{ scale: 0.95 }}
//             onClick={() => {
//               setSelectedIngredient(null);
//               setIsStockModalOpen(true);
//             }}
//           >
//             Ajouter
//           </motion.button>
//         </div>
//       </div>

//       <div className="bg-gray-100 p-4 rounded-lg space-y-4">
//         <div className="flex justify-between items-center">
//           <h3 className="text-lg font-medium text-gray-700">Filtres</h3>
//           <motion.button
//             onClick={() => setIsFilterCollapsed(!isFilterCollapsed)}
//             className="text-gray-600 hover:text-red-600"
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//           >
//             {isFilterCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
//           </motion.button>
//         </div>
//         <AnimatePresence>
//           {!isFilterCollapsed && (
//             <motion.div
//               initial={{ height: 0, opacity: 0 }}
//               animate={{ height: "auto", opacity: 1 }}
//               exit={{ height: 0, opacity: 0 }}
//               transition={{ duration: 0.2 }}
//               className="space-y-4"
//             >
//               <div className="flex items-center space-x-4">
//                 <span className="text-sm font-medium text-gray-700">Seuil d'alerte:</span>
//                 <input
//                   type="range"
//                   min="0"
//                   max="50"
//                   value={alertThreshold}
//                   onChange={(e) => setAlertThreshold(parseInt(e.target.value))}
//                   className="w-32"
//                 />
//                 <span className="text-sm font-medium bg-red-100 text-red-800 px-2 py-1 rounded">
//                   {alertThreshold} {selectedUnit === "all" ? "unités" : unitOptions.find(opt => opt.value === selectedUnit)?.label || "unités"}
//                 </span>
//               </div>
//               <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
//                   <Select
//                     options={itemTypeOptions as readonly (Option<"all" | InventoryItemType> | GroupBase<Option<"all" | InventoryItemType>>)[]}
//                     value={itemTypeOptions.find((option) => option.value === selectedItemType) as PropsValue<Option<"all" | InventoryItemType>> | undefined}
//                     onChange={handleItemTypeChange}
//                     styles={customSelectStyles}
//                     placeholder="Type d'élément"
//                     isClearable={false}
//                     isSearchable
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Unité</label>
//                   <Select
//                     options={availableUnits as Option<"all" | InventoryUnit>[]}
//                     value={availableUnits.find(
//                       (option) => option.value === selectedUnit
//                     ) as Option<"all" | InventoryUnit>}
//                     onChange={handleUnitChange}
//                     styles={customSelectStyles}
//                     placeholder="Unité"
//                     isClearable={false}
//                     isSearchable
//                     isDisabled={availableUnits.length === 0}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
//                   <Select
//                     options={tagOptions as readonly (Option<string | "all"> | GroupBase<Option<string | "all">>)[]}
//                     value={tagOptions.find((option) => option.value === selectedTag) as PropsValue<Option<string | "all">> | undefined}
//                     onChange={handleTagChange}
//                     styles={customSelectStyles}
//                     placeholder="Tag"
//                     isClearable={false}
//                     isSearchable
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
//                   <Select
//                     options={categoryOptions as readonly (Option<string | "all"> | GroupBase<Option<string | "all">>)[]}
//                     value={categoryOptions.find((option) => option.value === selectedCategory) as PropsValue<Option<string | "all">> | undefined}
//                     onChange={handleCategoryChange}
//                     styles={customSelectStyles}
//                     placeholder="Catégorie"
//                     isClearable={false}
//                     isSearchable
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">Statut du stock</label>
//                   <Select
//                     options={stockStatusOptions as readonly (Option<"all" | "exhausted" | "non-exhausted"> | GroupBase<Option<"all" | "exhausted" | "non-exhausted">>)[]}
//                     value={stockStatusOptions.find((option) => option.value === selectedStockStatus) as PropsValue<Option<"all" | "exhausted" | "non-exhausted">> | undefined}
//                     onChange={handleStockStatusChange}
//                     styles={customSelectStyles}
//                     placeholder="Statut du stock"
//                     isClearable={false}
//                     isSearchable
//                   />
//                 </div>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>

//       <div className="space-y-2">
//         {criticalStockIngredients.length > 0 && (
//           <motion.div
//             className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center"
//             initial={{ opacity: 0, scale: 0.8 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.3 }}
//           >
//             <AlertTriangle size={18} className="mr-2 shrink-0" />
//             <div>
//               <p className="text-sm font-medium">Stock épuisé: {criticalStockIngredients.length} éléments</p>
//               <Collapse ghost>
//                 <Panel className="text-white" header="Voir les ingrédients indisponibles" key="1">
//                   <ul className="list-disc pl-5 text-sm">
//                     {criticalStockIngredients.map((ing) => (
//                       <li key={ing.id}>{ing.name}</li>
//                     ))}
//                   </ul>
//                 </Panel>
//               </Collapse>
//             </div>
//           </motion.div>
//         )}
//         {unavailableDishes?.length > 0 && (
//           <motion.div
//             className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg flex items-center"
//             initial={{ opacity: 0, scale: 0.8 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.3 }}
//           >
//             <AlertTriangle size={18} className="mr-2 shrink-0" />
//             <div>
//               <p className="text-sm font-medium">Plats indisponibles: {unavailableDishes.length}</p>
//               <Collapse ghost>
//                 <Panel header="Voir les plats indisponibles" key="1">
//                   <ul className="list-disc pl-5 text-sm">
//                     {unavailableDishes.map((dish) => (
//                       <li key={dish.id}>{dish.name}</li>
//                     ))}
//                   </ul>
//                 </Panel>
//               </Collapse>
//             </div>
//           </motion.div>
//         )}
//         {lowStockIngredients?.length > 0 && criticalStockIngredients?.length < lowStockIngredients?.length && (
//           <motion.div
//             className="bg-orange-100 text-orange-800 px-4 py-2 rounded-lg flex items-center"
//             initial={{ opacity: 0, scale: 0.8 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.3 }}
//           >
//             <AlertTriangle size={18} className="mr-2 shrink-0" />
//             <div>
//               <p className="text-sm font-medium">
//                 Stock faible: {lowStockIngredients.length - criticalStockIngredients.length} éléments
//               </p>
//             </div>
//           </motion.div>
//         )}
//       </div>

//       <AnimatePresence mode="wait">
//         {viewMode === "charts" ? (
//           <motion.div
//             key="charts"
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -20 }}
//             transition={{ duration: 0.3 }}
//           >
//             <IngredientCharts ingredients={filteredIngredients} alertThreshold={alertThreshold} />
//           </motion.div>
//         ) : viewMode === "history" ? (
//           <motion.div
//             key="history"
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -20 }}
//             transition={{ duration: 0.3 }}
//           >
//             <TransactionHistory />
//           </motion.div>
//         ) : (
//           <motion.div
//             key="list"
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -20 }}
//             transition={{ duration: 0.3 }}
//           >
//             <motion.div
//               className="z-0 rounded-lg overflow-hidden"
//               initial={{ scale: 0.95 }}
//               animate={{ scale: 1 }}
//               transition={{ duration: 0.3 }}
//             >
//               <div className="px-4 pb-4 py-3 border-gray-200 flex justify-between items-center sticky top-0 z-10">
//                 <h3 className="text-base font-medium text-gray-700">
//                   Éléments ({filteredIngredients.length})
//                 </h3>
//               </div>
//               <div className="relative mb-4 mx-2">
//                 <Search
//                   size={18}
//                   className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
//                 />
//                 <input
//                   type="text"
//                   placeholder="Rechercher un élément..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                 />
//               </div>
//               <ProductTable ingredients={filteredIngredients} />

//               {totalPages > 1 && (
//                 <div className="px-4 py-3 border-t border-gray-200 flex justify-between items-center">
//                   <button
//                     onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//                     disabled={currentPage === 1}
//                     className="px-3 py-1 text-sm text-gray-600 disabled:opacity-50 hover:text-red-600"
//                   >
//                     Précédent
//                   </button>
//                   <span className="text-sm text-gray-600">
//                     Page {currentPage} sur {totalPages}
//                   </span>
//                   <button
//                     onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
//                     disabled={currentPage === totalPages}
//                     className="px-3 py-1 text-sm text-gray-600 disabled:opacity-50 hover:text-red-600"
//                   >
//                     Suivant
//                   </button>
//                 </div>
//               )}
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <StockUpdateModal
//         isOpen={isStockModalOpen}
//         onClose={() => setIsStockModalOpen(false)}
//         ingredientId={selectedIngredient}
//         alertThreshold={alertThreshold}
//       />
//     </motion.div>
//   );
// };