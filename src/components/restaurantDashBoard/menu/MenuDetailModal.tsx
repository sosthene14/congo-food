// import { useState, useEffect } from "react";
// import { Plus, X, Tag, Calendar } from "lucide-react";
// import { Menu, MenuType, Dish, Category } from "../../../common/types";
// import { doc, Timestamp, updateDoc } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";
// import { message, Modal, Switch, Spin } from "antd";
// import { firebaseTimestampToDateFr, getMenuTypeName } from '../../../common/utils';

// interface MenuDetailsModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   selectedMenu: Menu;
//   categories: Category[];
//   getDishById: (dishId: string) => Dish | undefined;
//   updateMenu: (updatedMenu: Menu) => void;
//   handleEditMenu: () => void;
//   setShowDishSelectorModal: (value: boolean) => void;
// }

// interface DishAssignment {
//   date: string;
//   mealType: string;
//   dishIds: string[];
// }

// export const menuTypeIcons: { [key in MenuType]: JSX.Element } = {
//   [MenuType.STANDARD]: <Tag size={12} className="mr-1" />,
//   [MenuType.VEGETARIAN]: <Tag size={12} className="mr-1" />,
//   [MenuType.VEGAN]: <Tag size={12} className="mr-1" />,
//   [MenuType.GLUTEN_FREE]: <Tag size={12} className="mr-1" />,
//   [MenuType.SPECIAL]: <Tag size={12} className="mr-1" />,
//   [MenuType.KIDS]: <Tag size={12} className="mr-1" />,
//   [MenuType.BREAKFAST]: <Tag size={12} className="mr-1" />,
//   [MenuType.LUNCH]: <Tag size={12} className="mr-1" />,
//   [MenuType.DINNER]: <Tag size={12} className="mr-1" />,
//   [MenuType.FASTFOOD]: <Tag size={12} className="mr-1" />,
//   [MenuType.BEVERAGE]: <Tag size={12} className="mr-1" />
// };

// const getWeekDays = (startDate: Timestamp) => {
//   if (!startDate) return [];
//   const start = startDate instanceof Date ? startDate : new Date(startDate.seconds * 1000);
//   const days = [];
//   for (let i = 0; i < 7; i++) {
//     const day = new Date(start);
//     day.setDate(start.getDate() + i);
//     days.push(day);
//   }
//   return days;
// };

// const getWeekEndDate = (startDate: Timestamp) => {
//   if (!startDate) return null;
//   const start = startDate instanceof Date ? startDate : new Date(startDate.seconds * 1000);
//   const end = new Date(start);
//   end.setDate(start.getDate() + 6);
//   return end;
// };

// const MenuDetailsModal = ({
//   isOpen,
//   onClose,
//   selectedMenu,
//   categories,
//   getDishById,
//   updateMenu,
//   handleEditMenu,
//   setShowDishSelectorModal,
// }: MenuDetailsModalProps) => {
//   const [updatedDishes, setUpdatedDishes] = useState<DishAssignment[]>(selectedMenu?.dishes || []);
//   const [isModified, setIsModified] = useState(false);
//   const [isAvailable, setIsAvailable] = useState<boolean>(selectedMenu?.isAvailable || false);
//   const [isToggling, setIsToggling] = useState(false);

//   useEffect(() => {
//     if (selectedMenu && selectedMenu.dishes) {
//       setUpdatedDishes(selectedMenu.dishes);
//       setIsAvailable(selectedMenu.isAvailable);
//       setIsModified(false);
//     }
//   }, [selectedMenu]);

//   // const checkIfModified = (newDishes: DishAssignment[]) => {
//   //   const originalDishes = JSON.stringify([...(selectedMenu?.dishes || [])].sort());
//   //   const modifiedDishes = JSON.stringify([...newDishes].sort());
//   //   return originalDishes !== modifiedDishes;
//   // };

//   const handleRemoveDish = async (date: string, mealType: string, dishId: string) => {
//     const dish = getDishById(dishId);
//     if (!dish) return;

//     Modal.confirm({
//       title: "Confirmer le retrait",
//       content: `Voulez-vous vraiment retirer le plat "${dish.name}" du menu pour ${mealType} le ${new Date(
//         date
//       ).toLocaleDateString("fr-FR")} ?`,
//       okText: "Confirmer",
//       okType: "danger",
//       cancelText: "Annuler",
//       onOk: async () => {
//         try {
//           // Mettre à jour l'état local
//           const newDishes = updatedDishes
//             .map((a) =>
//               a.date === date && a.mealType === mealType
//                 ? { ...a, dishIds: a.dishIds.filter((id) => id !== dishId) }
//                 : a
//             )
//             .filter((a) => a.dishIds.length > 0);
          
//           // Mettre à jour Firestore
//           if (!selectedMenu || !selectedMenu.id) {
//             message.error("ID du menu manquant");
//             return;
//           }
//           const menuRef = doc(db, "menus", selectedMenu.id);
//           await updateDoc(menuRef, { dishes: newDishes });

//           // Mettre à jour l'état local et le parent
//           setUpdatedDishes(newDishes);
//           const updatedMenu = { ...selectedMenu, dishes: newDishes };
//           updateMenu(updatedMenu);
//           setIsModified(false); // Pas de modifications en attente, car déjà sauvegardé

//           message.success(`Plat "${dish.name}" retiré avec succès.`);
//         } catch (error) {
//           console.error("Erreur lors de la suppression du plat :", error);
//           message.error("Échec de la suppression du plat dans la base de données.");
//         }
//       },
//       onCancel: () => {
//         // Ne rien faire si l'utilisateur annule
//       },
//     });
//   };

//   const handleToggleAvailability = async () => {
//     if (!selectedMenu || !selectedMenu.id) {
//       message.error("ID du menu manquant");
//       return;
//     }

//     setIsToggling(true);
//     try {
//       const menuRef = doc(db, "menus", selectedMenu.id);
//       const updatedMenu = { ...selectedMenu, isAvailable: !isAvailable };
//       await updateDoc(menuRef, { isAvailable: !isAvailable });
//       setIsAvailable(!isAvailable);
//       updateMenu(updatedMenu);
//       message.success(`Menu ${!isAvailable ? 'activé' : 'désactivé'} avec succès`);
//     } catch (error) {
//       console.error("Erreur lors de la mise à jour de la disponibilité :", error);
//       message.error("Échec de la mise à jour de la disponibilité");
//     } finally {
//       setIsToggling(false);
//     }
//   };

//   const saveMenu = async () => {
//     if (!selectedMenu || !selectedMenu.id) {
//       message.error("ID du menu manquant");
//       return;
//     }

//     try {
//       const menuRef = doc(db, "menus", selectedMenu.id);
//       const updatedMenu = { ...selectedMenu, dishes: updatedDishes };
//       await updateDoc(menuRef, { dishes: updatedDishes });
//       updateMenu(updatedMenu);
//       message.success("Menu mis à jour avec succès");
//       setIsModified(false);
//     } catch (error) {
//       console.error("Erreur lors de la mise à jour du menu :", error);
//       message.error("Échec de la mise à jour du menu");
//     }
//   };

//   if (!selectedMenu) {
//     return null;
//   }

//   const weekDays = selectedMenu.isWeeklyMenu ? getWeekDays(selectedMenu.weekStartDate as unknown as Timestamp) : [];
//   const weekEndDate = selectedMenu.isWeeklyMenu ? getWeekEndDate(selectedMenu.weekStartDate as unknown as Timestamp) : null;

//   return (
//     <Modal
//       open={isOpen}
//       onCancel={onClose}
//       footer={null}
//       width={1000}
//       bodyStyle={{ maxHeight: '90vh', overflowY: 'auto' }}
//       centered
//       className="rounded-lg"
//     >
//       <div className="p-6">
//         <div className="flex justify-between items-center mb-6 pb-2 border-b">
//           <h3 className="text-2xl font-semibold text-gray-800">Détails du menu</h3>
//           <div className="flex items-center space-x-3">
//             <span
//               className={`px-3 py-1 rounded-full text-sm font-medium ${
//                 isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//               }`}
//             >
//               {isAvailable ? 'Actif' : 'Inactif'}
//             </span>
//             <Spin spinning={isToggling}>
//               <Switch
//                 checked={isAvailable}
//                 onChange={handleToggleAvailability}
//                 disabled={isToggling}
//                 aria-label="Activer/Désactiver le menu"
//               />
//             </Spin>
//           </div>
//         </div>

//         <div className="flex justify-end mb-6 space-x-3">
//           <button
//             className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
//             onClick={handleEditMenu}
//             aria-label="Modifier le menu"
//           >
//             Modifier
//           </button>
//           {isModified && (
//             <button
//               className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
//               onClick={saveMenu}
//               aria-label="Sauvegarder les modifications"
//             >
//               Sauvegarder
//             </button>
//           )}
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//           <div className="col-span-1">
//             {selectedMenu.imageUrl ? (
//               <img
//                 src={selectedMenu.imageUrl}
//                 alt={`Menu ${selectedMenu.name}`}
//                 className="w-full h-48 rounded-lg shadow-md object-cover"
//               />
//             ) : (
//               <div className="w-full h-48 bg-gray-100 rounded-lg shadow-md flex items-center justify-center">
//                 <span className="text-gray-400 text-lg">Aucune image</span>
//               </div>
//             )}
//           </div>
//           <div className="col-span-2 flex flex-col space-y-4">
//             <div>
//               <h4 className="font-medium text-gray-600 mb-1">Nom du menu</h4>
//               <p className="text-gray-800 text-lg font-semibold">{selectedMenu.name}</p>
//             </div>
//             <div>
//               <h4 className="font-medium text-gray-600 mb-1">Type de menu</h4>
//               <span className="text-sm bg-gray-100 text-gray-800 rounded px-3 py-1 flex items-center">
//                 {menuTypeIcons[selectedMenu.type]} {getMenuTypeName(selectedMenu.type)}
//               </span>
//             </div>
//             <div>
//               <h4 className="font-medium text-gray-600 mb-1">Description</h4>
//               <p className="text-gray-800">{selectedMenu.description || "Aucune description"}</p>
//             </div>
//           </div>
//         </div>

//         {selectedMenu.isWeeklyMenu && (
//           <div className="mb-6 border rounded-lg p-4 bg-gray-50">
//             <h4 className="font-medium text-gray-600 mb-3 flex items-center">
//               <Calendar size={16} className="mr-2" />
//               Menu de la semaine
//             </h4>
//             <div className="flex flex-col items-center">
//               <div className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-medium">
//                 Semaine {selectedMenu.weekOfYear || ''}
//               </div>
//             </div>
//           </div>
//         )}

//         {selectedMenu.isWeeklyMenu && (
//           <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg mb-6">
//             <h4 className="font-medium text-blue-700 mb-3">Dates de validité du menu</h4>
//             <div className="flex items-center justify-center gap-4 mb-4">
//               <div className="bg-white px-4 py-2 rounded-lg border border-blue-200 text-center">
//                 <span className="block text-xs text-gray-500">Début</span>
//                 <span className="font-medium text-gray-800">{firebaseTimestampToDateFr(selectedMenu.weekStartDate)}</span>
//               </div>
//               <span className="text-gray-400">→</span>
//               <div className="bg-white px-4 py-2 rounded-lg border border-blue-200 text-center">
//                 <span className="block text-xs text-gray-500">Fin</span>
//                 <span className="font-medium text-gray-800">{firebaseTimestampToDateFr(weekEndDate)}</span>
//               </div>
//             </div>
//             <div className="grid grid-cols-7 gap-2">
//               {weekDays.map((day, index) => (
//                 <div key={index} className="bg-white border rounded-lg p-2 text-center shadow-sm">
//                   <span className="block text-xs text-gray-500 capitalize">
//                     {day.toLocaleDateString('fr-FR', { weekday: 'short' })}
//                   </span>
//                   <span className="font-medium text-sm">
//                     {day.getDate()}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {selectedMenu.type === MenuType.SPECIAL && (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
//             <div>
//               <h4 className="font-medium text-gray-600 mb-1">Date de début</h4>
//               <p className="text-gray-800">
//                 {firebaseTimestampToDateFr(selectedMenu?.startDate)}
//               </p>
//             </div>
//             <div>
//               <h4 className="font-medium text-gray-600 mb-1">Date de fin</h4>
//               <p className="text-gray-800">
//                 {firebaseTimestampToDateFr(selectedMenu?.endDate)}
//               </p>
//             </div>
//           </div>
//         )}

//         <div className="mt-8">
//           <div className="flex justify-between items-center mb-4">
//             <h4 className="text-lg font-medium text-gray-800">Plats du menu</h4>
//             <button
//               className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center"
//               onClick={() => setShowDishSelectorModal(true)}
//               aria-label="Ajouter des plats"
//             >
//               <Plus size={16} className="mr-2" />
//               Ajouter des plats
//             </button>
//           </div>

//           <div className="min-h-[200px] border-2 border-dashed border-gray-200 rounded-lg p-4">
//             {updatedDishes.length > 0 ? (
//               <div className="space-y-4">
//                 {updatedDishes.map((assignment) => (
//                   <div key={`${assignment.date}-${assignment.mealType}`} className="bg-gray-50 p-4 rounded-lg">
//                     <h5 className="font-medium text-gray-800 mb-2">
//                       {assignment.mealType} - {new Date(assignment.date).toLocaleDateString('fr-FR')}
//                     </h5>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       {assignment.dishIds.map((dishId) => {
//                         const dish = getDishById(dishId);
//                         if (!dish) return null;
//                         return (
//                           <div
//                             key={dishId}
//                             className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-sm hover:shadow-md transition"
//                           >
//                             <div className="flex items-center">
//                               {dish.imageUrl ? (
//                                 <div className="w-16 h-16 bg-gray-200 rounded-md mr-4 overflow-hidden">
//                                   <img
//                                     src={dish.imageUrl}
//                                     alt={dish.name}
//                                     className="w-full h-full object-cover"
//                                   />
//                                 </div>
//                               ) : (
//                                 <div className="w-16 h-16 bg-red-50 rounded-md mr-4 flex items-center justify-center">
//                                   <span className="text-red-600 text-2xl">🍽️</span>
//                                 </div>
//                               )}
//                               <div>
//                                 <h5 className="font-medium text-gray-800">{dish?.name}</h5>
//                                 <div className="flex items-center mt-2 space-x-3">
//                                   <span className="text-gray-600 text-sm">{dish.price.toFixed(2)} XOF</span>
//                                   <span className="text-xs bg-gray-100 text-gray-800 rounded px-2 py-1">
//                                     {categories.find((c) => c.id === dish.categoryId)?.name || dish.categoryId}
//                                   </span>
//                                 </div>
//                               </div>
//                             </div>
//                             <button
//                               className="text-gray-500 hover:text-red-600 transition"
//                               onClick={() => handleRemoveDish(assignment.date, assignment.mealType, dishId)}
//                               aria-label={`Retirer ${dish.name} du menu`}
//                             >
//                               <X size={20} />
//                             </button>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="flex flex-col items-center justify-center h-48 text-gray-400">
//                 <span className="text-lg mb-2">Aucun plat ajouté</span>
//                 <span className="text-sm text-center">Utilisez le bouton "Ajouter des plats"</span>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </Modal>
//   );
// };

// export default MenuDetailsModal;