// //@ts-nocheck
// import { motion, AnimatePresence } from "framer-motion";
// import { X, Plus } from "lucide-react";
// import Select from "react-select";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { Menu, MenuType, Dish } from "../../../common/types";
// import { message, Spin } from "antd";
// import { firebaseTimestampToDate, getMenuTypeName, getWeekOfYear, getWeekDateRange, formatWeekRange } from "../../../common/utils";
// import { useState, useMemo, useEffect } from "react";

// interface CreateEditMenuModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   isEditing: boolean;
//   newMenu: Partial<Menu>;
//   setNewMenu: (menu: Partial<Menu>) => void;
//   handleCreateMenu: () => Promise<void>;
//   getDishById: (dishId: string) => Dish | undefined;
//   setShowDishSelectorModal: (value: boolean) => void;
// }
// // 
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

// const datePickerStyles = `
//   .react-datepicker-wrapper {
//     width: 100%;
//   }
//   .react-datepicker__input-container input {
//     width: 100%;
//     padding: 0.5rem 0.75rem;
//     border: 1px solid #d1d5db;
//     border-radius: 0.5rem;
//     font-size: 0.875rem;
//     line-height: 1.25rem;
//     transition: all 0.2s;
//   }
//   .react-datepicker__input-container input:focus {
//     outline: none;
//     border-color: #ef4444;
//     box-shadow: 0 0 0 2px #fecaca;
//   }
//   .react-datepicker__input-container input::placeholder {
//     color: #9ca3af;
//   }
//   .react-datepicker {
//     border: 1px solid #d1d5db;
//     border-radius: 0.5rem;
//     font-family: inherit;
//   }
//   .react-datepicker__header {
//     background-color: #fef2f2;
//     border-bottom: 1px solid #d1d5db;
//   }
//   .react-datepicker__day--selected,
//   .react-datepicker__day--keyboard-selected {
//     background-color: #ef4444;
//     color: white;
//   }
//   .react-datepicker__day:hover {
//     background-color: #fef2f2;
//   }
// `;

// export const CreateEditMenuModal = ({
//   isOpen,
//   onClose,
//   isEditing,
//   newMenu,
//   setNewMenu,
//   handleCreateMenu,
//   getDishById,
//   setShowDishSelectorModal,
// }: CreateEditMenuModalProps) => {
//   const [isLoading, setIsLoading] = useState(false);

//   const menuTypeOptions = Object.values(MenuType).map((type) => ({
//     value: type,
//     label: getMenuTypeName(type),
//   }));

//   useEffect(()=>{
//     console.log(newMenu)
//   },[newMenu])

//   // Calculer la plage de dates pour la semaine sélectionnée
//   const weekRange = useMemo(() => {
//     if (newMenu.weekStartDate) {
//       const { start, end } = getWeekDateRange(newMenu.weekStartDate);
//       return formatWeekRange(start, end);
//     }
//     return "";
//   }, [newMenu.weekStartDate]);

//   // Handle image upload and convert to Base64
//   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (!file.type.startsWith("image/")) {
//         message.error("Veuillez sélectionner une image (JPEG, PNG, etc.).");
//         return;
//       }
//       if (file.size > 5 * 1024 * 1024) {
//         message.error("L'image ne doit pas dépasser 5 Mo.");
//         return;
//       }
//       const reader = new FileReader();
//       reader.onload = () => {
//         setNewMenu({ ...newMenu, imageUrl: reader.result as string });
//       };
//       reader.onerror = () => {
//         message.error("Erreur lors de la lecture de l'image.");
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   // Remove uploaded image
//   const handleRemoveImage = () => {
//     setNewMenu({ ...newMenu, imageUrl: undefined });
//   };

//   // Validation des dates et du menu de la semaine
//   const validateDates = () => {
//     if (newMenu.type === MenuType.SPECIAL) {
//       if (!newMenu.startDate || !newMenu.endDate) {
//         message.error("Les dates de début et de fin sont obligatoires pour un menu spécial.");
//         return false;
//       }
//       if (newMenu.startDate > newMenu.endDate) {
//         message.error("La date de fin doit être postérieure à la date de début.");
//         return false;
//       }
//     }
//     if (newMenu.isWeeklyMenu && !newMenu.weekStartDate) {
//       message.error("Veuillez sélectionner une date pour le menu de la semaine.");
//       return false;
//     }
//     return true;
//   };

//   const handleSubmit = async () => {
//     if (!validateDates()) return;

//     setIsLoading(true);
//     try {
//       await handleCreateMenu();
//       onClose();
//     } catch (error) {
//       console.error("Erreur lors de la création/modification du menu :", error);
//       message.error(
//         isEditing
//           ? "Échec de la modification du menu."
//           : "Échec de la création du menu."
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <motion.div
//           className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//           transition={{ duration: 0.3 }}
//         >
//           <motion.div
//             className="bg-white rounded-lg shadow-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto relative"
//             initial={{ scale: 0.9, opacity: 0 }}
//             animate={{ scale: 1, opacity: 1 }}
//             exit={{ scale: 0.9, opacity: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <style>{datePickerStyles}</style>
//             <motion.button
//               className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
//               onClick={onClose}
//               whileHover={{ rotate: 90 }}
//             >
//               <X size={20} />
//             </motion.button>
//             <h2 className="text-xl font-semibold text-gray-800 mb-6 pb-2 border-b">
//               {isEditing ? "Modifier le menu" : "Créer un nouveau menu"}
//             </h2>
//             <p className="text-gray-500 mb-4">
//               {isEditing
//                 ? "Modifiez les détails du menu sélectionné"
//                 : "Ajoutez un nouveau menu à votre carte"}
//             </p>
//             <div className="grid gap-4">
//               <div className="grid gap-2">
//                 <label className="text-sm font-medium">Nom du menu</label>
//                 <input
//                   type="text"
//                   value={newMenu.name}
//                   onChange={(e) => setNewMenu({ ...newMenu, name: e.target.value })}
//                   placeholder="Nom du menu"
//                   className={getInputClasses()}
//                 />
//               </div>
//               <div className="grid gap-2 z-[100]">
//                 <label className="text-sm font-medium">Type de menu</label>
//                 <Select
//                   options={menuTypeOptions}
//                   value={menuTypeOptions.find((option) => option.value === newMenu.type)}
//                   onChange={(option) => setNewMenu({ ...newMenu, type: option?.value as MenuType })}
//                   styles={customSelectStyles}
//                   className="z-[100]"
//                   placeholder="Sélectionner un type"
//                   isSearchable={false}
//                 />
//               </div>
//               <div className="grid gap-2">
//                 <label className="text-sm font-medium flex items-center">
//                   <input
//                     type="checkbox"
//                     checked={newMenu.isWeeklyMenu || false}
//                     onChange={(e) =>
//                       setNewMenu({
//                         ...newMenu,
//                         isWeeklyMenu: e.target.checked,
//                         weekStartDate: e.target.checked ? newMenu.weekStartDate : undefined,
//                         weekOfYear: e.target.checked ? newMenu.weekOfYear : undefined,
//                       })
//                     }
//                     className="mr-2"
//                   />
//                   Menu de la semaine
//                 </label>
//                 {newMenu.isWeeklyMenu && (
//                   <div className="grid gap-2">
//                     <label className="text-sm font-medium">Début de la semaine</label>
//                     <DatePicker
//                       selected={newMenu.weekStartDate ? firebaseTimestampToDate(newMenu.weekStartDate) : null}
//                       onChange={(date: Date | null) => {
//                         if (date) {
//                           const weekOfYear = getWeekOfYear(date);
//                           setNewMenu({
//                             ...newMenu,
//                             weekStartDate: date,
//                             weekOfYear,
//                           });
//                         } else {
//                           setNewMenu({
//                             ...newMenu,
//                             weekStartDate: undefined,
//                             weekOfYear: undefined,
//                           });
//                         }
//                       }}
//                       dateFormat="dd/MM/yyyy"
//                       placeholderText="Sélectionner le début de la semaine"
//                       className={getInputClasses()}
//                       required
//                       minDate={new Date()}
//                     />
//                     {weekRange && (
//                       <p className="text-sm text-gray-500">
//                         Semaine {newMenu.weekOfYear} ({weekRange})
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//               <div className="grid gap-2">
//                 <label className="text-sm font-medium">Photo du menu</label>
//                 <input
//                   type="file"
//                   accept="image/*"
//                   onChange={handleImageUpload}
//                   className={getInputClasses()}
//                 />
//                 {newMenu.imageUrl && (
//                   <div className="mt-2">
//                     <img
//                       src={newMenu.imageUrl}
//                       alt="Menu preview"
//                       className="w-32 h-32 object-cover rounded-lg"
//                     />
//                     <motion.button
//                       className="mt-2 text-red-600 hover:text-red-800 text-sm"
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       onClick={handleRemoveImage}
//                     >
//                       Supprimer la photo
//                     </motion.button>
//                   </div>
//                 )}
//               </div>
//               <div className="grid gap-2">
//                 <label className="text-sm font-medium">Description</label>
//                 <textarea
//                   value={newMenu.description}
//                   onChange={(e) => setNewMenu({ ...newMenu, description: e.target.value })}
//                   placeholder="Description du menu"
//                   rows={3}
//                   className={getInputClasses()}
//                 />
//               </div>
//               {newMenu.type === MenuType.SPECIAL && (
//                 <div className="grid grid-cols-2 gap-4">
//                   <div className="grid gap-2">
//                     <label className="text-sm font-medium">Date de début</label>
//                     <DatePicker
//                       selected={newMenu.startDate ? firebaseTimestampToDate(newMenu.startDate) : null}
//                       onChange={(date: Date | null) =>
//                         setNewMenu({
//                           ...newMenu,
//                           startDate: date || undefined,
//                         })
//                       }
//                       dateFormat="dd/MM/yyyy"
//                       placeholderText="Sélectionner la date de début"
//                       className={getInputClasses()}
//                       required
//                       minDate={new Date()}
//                     />
//                   </div>
//                   <div className="grid gap-2">
//                     <label className="text-sm font-medium">Date de fin</label>
//                     <DatePicker
//                       selected={newMenu.endDate ? firebaseTimestampToDate(newMenu.endDate) : null}
//                       onChange={(date: Date | null) =>
//                         setNewMenu({
//                           ...newMenu,
//                           endDate: date || undefined,
//                         })
//                       }
//                       dateFormat="dd/MM/yyyy"
//                       placeholderText="Sélectionner la date de fin"
//                       className={getInputClasses()}
//                       required
//                       minDate={firebaseTimestampToDate(newMenu.startDate) || new Date()}
//                     />
//                   </div>
//                 </div>
//               )}
//               {newMenu.dishes && newMenu.dishes.length > 0 && (
//                 <div className="grid gap-2">
//                   <div className="flex justify-between items-center">
//                     <label className="text-sm font-medium">Plats sélectionnés</label>
//                     <motion.button
//                       className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm flex items-center"
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       onClick={() => setShowDishSelectorModal(true)}
//                     >
//                       <Plus size={14} className="mr-1" />
//                       Ajouter
//                     </motion.button>
//                   </div>
//                   <div className="border rounded-md p-2 max-h-40 overflow-y-auto">
//                     {newMenu.dishes.map((dishId) => {
//                       const dish = getDishById(dishId);
//                       if (!dish) return null;
//                       return (
//                         <div
//                           key={dishId}
//                           className="flex items-center justify-between py-1 px-2 hover:bg-gray-50 rounded"
//                         >
//                           <span>{dish.name}</span>
//                           <motion.button
//                             className="text-gray-500 hover:text-gray-700"
//                             whileHover={{ scale: 1.02 }}
//                             whileTap={{ scale: 0.98 }}
//                             onClick={() => {
//                               setNewMenu({
//                                 ...newMenu,
//                                 dishes: newMenu.dishes?.filter((id) => id !== dishId),
//                               });
//                             }}
//                           >
//                             <X size={14} />
//                           </motion.button>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               )}
//               <div className="flex justify-end space-x-3 pt-4 mt-4 border-t border-gray-100">
//                 <motion.button
//                   className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg"
//                   whileHover={{ scale: 1.02 }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={onClose}
//                   disabled={isLoading}
//                 >
//                   Annuler
//                 </motion.button>
//                 <motion.button
//                   className="px-6 py-2 bg-red-600 text-white rounded-lg flex items-center"
//                   whileHover={{ scale: 1.02 }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={handleSubmit}
//                   disabled={!newMenu.name || !newMenu.type || isLoading}
//                 >
//                   <Spin spinning={isLoading} size="small">
//                     <span className={isLoading ? "ml-2" : ""}>
//                       {isEditing ? "Enregistrer" : "Créer le menu"}
//                     </span>
//                   </Spin>
//                 </motion.button>
//               </div>
//             </div>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };