// import { motion } from "framer-motion";
// import { Calendar, Copy, Trash2 } from "lucide-react";
// import { Menu, MenuType } from "../../../common/types";
// import { Switch, message } from "antd";
// import { doc, updateDoc } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";
// import {
//   firebaseTimestampToDate,
//   firebaseTimestampToDateFr,
//   getMenuTypeName,
//   getWeekDateRange,
//   formatWeekRange,
//   getUniqueDishesCount,
// } from "../../../common/utils";
// import { useFetchDatas } from "../../../hooks/useFetchDatas";
// import { menuTypeIcons } from "./MenuDetailModal";
// import { useEffect } from "react";

// interface MenuListProps {
//   filteredMenus: Menu[];
//   selectedMenu: Menu | null;
//   handleMenuSelect: (menu: Menu) => void;
//   duplicateMenu: (menu: Menu) => void;
//   handleDeleteMenu: (menuId: string) => void;
//   setShowMenuDetailsModal: (value: boolean) => void;
//   setMenus: (menus: Menu[]) => void;
// }

// const defaultImage =
//   "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Good_Food_Display_-_NCI_Visuals_Online.jpg/500px-Good_Food_Display_-_NCI_Visuals_Online.jpg";

// const isSpecialMenuActive = (menu: Menu) => {
//   if (menu.type !== MenuType.SPECIAL || !menu.startDate || !menu.endDate) return false;
//   const today = new Date();
//   const startDate = firebaseTimestampToDate(menu.startDate);
//   const endDate = firebaseTimestampToDate(menu.endDate);
//   return (startDate || 0) <= today && today <= (endDate || 0);
// };

// const isWeeklyMenuActive = (menu: Menu) => {
//   if (!menu.isWeeklyMenu || !menu.weekStartDate) return false;
//   const today = new Date();
//   const { end } = getWeekDateRange(firebaseTimestampToDate(menu.weekStartDate) || new Date());
//   return today <= end;
// };

// const disableExpiredWeeklyMenu = async (menu: Menu) => {
//   if (!menu.isWeeklyMenu || !menu.weekStartDate || !menu.isAvailable) return;
//   const today = new Date();
//   const { end } = getWeekDateRange(firebaseTimestampToDate(menu.weekStartDate) || new Date());
//   if (today > end) {
//     try {
//       const menuRef = doc(db, "menus", menu.id as string);
//       await updateDoc(menuRef, { isAvailable: false });
//       message.info(`Le menu "${menu.name}" a été désactivé car la semaine est terminée.`);
//     } catch (error) {
//       console.error("Erreur lors de la désactivation du menu :", error);
//       message.error("Erreur lors de la désactivation automatique du menu.");
//     }
//   }
// };

// const isValidMenu = (menu: Menu): boolean => {
//   if (!menu.id || typeof menu.id !== "string") {
//     return false;
//   }
//   if (!menu.name || typeof menu.name !== "string" || menu.name.trim() === "") {
//     return false;
//   }
//   if (typeof menu.isAvailable !== "boolean") {
//     return false;
//   }

//   // Vérification des menus spéciaux
//   if (menu.type === MenuType.SPECIAL) {
//     if (!menu.startDate || !menu.endDate) {
//       console.warn(`Special menu "${menu.name}" invalid: Missing startDate or endDate`, menu);
//       return false;
//     }
//     const startDate = firebaseTimestampToDate(menu.startDate);
//     const endDate = firebaseTimestampToDate(menu.endDate);
//     if (isNaN(startDate?.getTime() || 0) || isNaN(endDate?.getTime() || 0)) {
//       return false;
//     }
//     if ((startDate || 0) > (endDate || 0)) {
//       return false;
//     }
//   }

//   // Vérification des menus de la semaine
//   if (menu.isWeeklyMenu) {
//     if (!menu.weekStartDate) {
//       console.warn(`Weekly menu "${menu.name}" invalid: Missing weekStartDate`, menu);
//       return false;
//     }
//     const weekStartDate = firebaseTimestampToDate(menu.weekStartDate);
//     if (isNaN(weekStartDate?.getTime() || 0)) {
//       return false;
//     }
//     if (!menu.weekOfYear || typeof menu.weekOfYear !== "number" || menu.weekOfYear < 1 || menu.weekOfYear > 52) {
//       console.warn(`Weekly menu "${menu.name}" invalid: Invalid weekOfYear`, menu);
//       return false;
//     }
//   }

//   return true;
// };

// const MenuCard = ({
//   menu,
//   isSelected,
//   handleMenuSelect,
//   toggleMenuActive,
//   duplicateMenu,
//   handleDeleteMenu,
// }: {
//   menu: Menu;
//   isSelected: boolean;
//   handleMenuSelect: (menu: Menu) => void;
//   toggleMenuActive: (menu: Menu, checked: boolean) => void;
//   duplicateMenu: (menu: Menu) => void;
//   handleDeleteMenu: (menuId: string) => void;
// }) => {
//   // Désactiver les menus de la semaine expirés au rendu
//   useEffect(() => {
//     disableExpiredWeeklyMenu(menu);
//   }, [menu]);
//   const uniqueDishesCount = getUniqueDishesCount(menu?.dishes);
//   return (
//     <motion.div
//       className={`rounded-lg cursor-pointer shadow-md z-0 overflow-hidden relative h-64 ${isSelected ? "ring-2 ring-red-500" : ""}`}
//       whileHover={{ scale: 1.02 }}
//       onClick={() => handleMenuSelect(menu)}
//     >
//       <img
//         style={{ filter: "brightness(50%)" }}
//         className="w-full z-2 h-full object-cover absolute inset-0 filter contrast-130"
//         src={menu.imageUrl || defaultImage}
//         alt={menu.name}
//       />
//       <div className="absolute inset-0 z-20 p-4 flex flex-col justify-between">
//         <div className="flex gap-2">
//           <span className="bg-green-200 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded flex items-center">
//             {menuTypeIcons[menu.type]} {getMenuTypeName(menu.type)}
//           </span>
//           {menu.type === MenuType.SPECIAL && (
//             <span className="bg-yellow-200 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded">
//               SPECIAL
//             </span>
//           )}
//           {menu.isWeeklyMenu && (
//             <span className="bg-blue-200 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
//               SEMAINE
//             </span>
//           )}
//         </div>
//         <div>
//           <div className="flex items-center justify-between mb-2">
//             <h2 className="text-lg font-bold text-white">{menu.name}</h2>
//             <Switch
//               checked={menu.isAvailable}
//               onChange={(checked, e) => {
//                 e.stopPropagation();
//                 toggleMenuActive(menu, checked);
//               }}
//               className={menu.isAvailable ? "bg-green-500" : "bg-gray-300"}
//             />
//           </div>
//           <p className="text-gray-100 text-sm">
//           {uniqueDishesCount} plat{uniqueDishesCount !== 1 ? "s" : ""}
//             {menu.type === MenuType.SPECIAL && menu.startDate && menu.endDate && (
//               <span>
//                 {" | Du "}
//                 {firebaseTimestampToDateFr(menu.startDate as any)} au{" "}
//                 {firebaseTimestampToDateFr(menu.endDate as any)}
//               </span>
//             )}
//             {menu.isWeeklyMenu && menu.weekStartDate && (
//               <span>
//                 {formatWeekRange(
//                   firebaseTimestampToDate(menu.weekStartDate)                )}
//               </span>
//             )}
//           </p>
//         </div>
//       </div>
//       <div
//         className={`absolute top-1/4 left-4 px-3 py-1 rounded-full text-xs font-medium ${
//           menu.isAvailable ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
//         }`}
//       >
//         {menu.isAvailable ? "Actif" : "Inactif"}
//       </div>
//       {menu.type === MenuType.SPECIAL && isSpecialMenuActive(menu) && (
//         <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
//           En cours
//         </div>
//       )}
//       {menu.isWeeklyMenu && isWeeklyMenuActive(menu) && (
//         <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
//           En cours
//         </div>
//       )}
//       <div className="absolute z-[50] bottom-4 right-4 flex gap-2">
//         <motion.button
//           className="text-white hover:text-gray-300"
//           whileHover={{ scale: 1.1 }}
//           whileTap={{ scale: 0.9 }}
//           onClick={(e) => {
//             e.stopPropagation();
//             duplicateMenu(menu);
//           }}
//         >
//           <Copy size={18} />
//         </motion.button>
//         <motion.button
//           className="text-white cursor-pointer hover:text-red-300"
//           whileHover={{ scale: 1.1 }}
//           whileTap={{ scale: 0.9 }}
//           onClick={(e) => {
//             e.stopPropagation();
//             handleDeleteMenu(menu.id as string);
//           }}
//         >
//           <Trash2 size={18} />
//         </motion.button>
//       </div>
//     </motion.div>
//   );
// };

// export const MenuList = ({
//   filteredMenus,
//   selectedMenu,
//   handleMenuSelect,
//   duplicateMenu,
//   handleDeleteMenu,
// }: MenuListProps) => {
//   const { getMenus } = useFetchDatas();

//   const toggleMenuActive = async (menu: Menu, checked: boolean) => {
//     try {
//       const menuRef = doc(db, "menus", menu.id as string);
//       await updateDoc(menuRef, { isAvailable: checked });
//       getMenus();
//       message.success(`Menu ${checked ? "activé" : "désactivé"} avec succès`);
//     } catch (error) {
//       console.error("Erreur lors de la mise à jour de l'état du menu :", error);
//       message.error("Une erreur est survenue lors de la mise à jour de l'état du menu.");
//     }
//   };

//   // Vérifier et désactiver les menus de la semaine expirés au chargement
//   useEffect(() => {
//     filteredMenus?.forEach((menu) => {
//       if (menu?.isWeeklyMenu) {
//         disableExpiredWeeklyMenu(menu).then(() => getMenus());
//       }
//     });
//   }, []);

//   // Filtrer les menus valides
//   const validMenus = filteredMenus.filter((menu) => isValidMenu(menu));

//   return (
//     <motion.div className="space-y-6">
//       <h3 className="text-2xl font-bold text-gray-900">Menus</h3>
//       {validMenus.length > 0 ? (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//           {validMenus.map((menu) => (
//             <MenuCard
//               key={menu.id}
//               menu={menu}
//               isSelected={selectedMenu?.id === menu.id}
//               handleMenuSelect={handleMenuSelect}
//               toggleMenuActive={toggleMenuActive}
//               duplicateMenu={duplicateMenu}
//               handleDeleteMenu={handleDeleteMenu}
//             />
//           ))}
//         </div>
//       ) : (
//         <motion.div
//           className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//         >
//           <Calendar size={64} className="text-gray-300 mb-6" />
//           <p className="text-gray-700 text-xl font-semibold">Aucun menu valide disponible</p>
//           <p className="text-gray-500 text-sm mt-2">Créez ou corrigez un menu pour commencer</p>
//         </motion.div>
//       )}
//     </motion.div>
//   );
// };