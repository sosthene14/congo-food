// //@ts-nocheck
// import { useState, useMemo, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Menu, MenuType, Dish } from "../../../common/types";
// import { useDishStore } from "../../../store/dishStore";
// import { useCategoryStore } from "../../../store/categoryStore";
// import { MenuHeader } from "./MenuHeader";
// import { MenuFilters } from "./MenuFilters";
// import { MenuList } from "./MenuList";
// import { CreateEditMenuModal } from "./CreateEditMenuModal";
// import { DishSelectorModal } from "./DishSelectorModal";
// import { MenuStats } from "./Menustats";
// import MenuDetailsModal from "./MenuDetailModal";
// import { addDoc, collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";
// import { message, Modal } from "antd";
// import { useMenuStore } from "../../../store/useMenuStore";
// import { useDeleteDatas } from "../../../hooks/useDeleteData";
// import { firebaseTimestampToDate } from "../../../common/utils";
// import { useFetchDatas } from "../../../hooks/useFetchDatas";

// interface DishAssignment {
//   date: string;
//   mealType: string;
//   dishIds: string[];
// }

// export const MenuManager = () => {
//   const { menus: menuDb } = useMenuStore();
//   const [menus, setMenus] = useState<Menu[]>([]);
//   const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
//   const [isCreatingMenu, setIsCreatingMenu] = useState(false);
//   const [showCreateMenuModal, setShowCreateMenuModal] = useState(false);
//   const [showDishSelectorModal, setShowDishSelectorModal] = useState(false);
//   const [showMenuDetailsModal, setShowMenuDetailsModal] = useState(false);
//   const [newMenu, setNewMenu] = useState<Partial<Menu>>({
//     name: "",
//     type: MenuType.STANDARD,
//     description: "",
//     dishes: [],
//     isAvailable: true,
//   });
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedMenuType, setSelectedMenuType] = useState<string | null>(null);
//   const [selectedActiveFilter, setSelectedActiveFilter] = useState<string | null>(null);
//   const [dishSearchTerm, setDishSearchTerm] = useState("");
//   const [showCharts, setShowCharts] = useState(false);
//   const [activeTab, setActiveTab] = useState<"all" | "special">("all");
//   const { dishes } = useDishStore();
//   const { categories } = useCategoryStore();

//   useEffect(() => {
//     if (menuDb) {
//       setMenus(menuDb);
//     }
//   }, [menuDb]);

//   useEffect(() => {
//     const checkExpiredMenus = async () => {
//       const today = new Date();
//       const expiredMenus = menus.filter(
//         (menu) =>
//           menu.type === MenuType.SPECIAL &&
//           menu?.endDate &&
//           (firebaseTimestampToDate(menu?.endDate) || new Date()) < today &&
//           menu?.isAvailable
//       );

//       for (const menu of expiredMenus) {
//         try {
//           const menuRef = doc(db, "menus", menu.id as string);
//           await updateDoc(menuRef, { isAvailable: false });
//           setMenus((prev) =>
//             prev.map((m) => (m.id === menu.id ? { ...m, isAvailable: false } : m))
//           );
//           message.info(`Le menu "${menu.name}" a été désactivé car il est expiré.`);
//         } catch (error) {
//           console.error("Erreur lors de la désactivation du menu :", error);
//         }
//       }
//     };

//     checkExpiredMenus();
//   }, [menus]);

//   const filteredMenus = useMemo(() => {
//     return menus?.filter((menu) => {
//       const matchesSearch =
//         menu?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         (menu.description &&
//           menu.description.toLowerCase().includes(searchTerm.toLowerCase()));
//       const matchesType =
//         activeTab === "special"
//           ? menu?.type === MenuType.SPECIAL
//           : selectedMenuType
//           ? menu?.type === selectedMenuType
//           : true;
//       const matchesActive =
//         selectedActiveFilter === null
//           ? true
//           : selectedActiveFilter === "active"
//           ? menu?.isAvailable
//           : !menu.isAvailable;
//       return matchesSearch && matchesType && matchesActive;
//     });
//   }, [menus, searchTerm, selectedMenuType, selectedActiveFilter, activeTab]);

//   const filteredDishes = useMemo(() => {
//     return dishes.filter((dish) => {
//       const matchesSearch =
//         dishSearchTerm === "" ||
//         dish.name.toLowerCase().includes(dishSearchTerm.toLowerCase()) ||
//         dish.description.toLowerCase().includes(dishSearchTerm.toLowerCase());
//       return matchesSearch && dish.isAvailable;
//     });
//   }, [dishes, dishSearchTerm]);

//   const activeFilterCount = [
//     searchTerm.trim() !== "",
//     selectedMenuType !== null,
//     selectedActiveFilter !== null,
//   ].filter(Boolean).length;

//   useEffect(() => {
//     if (showDishSelectorModal) {
//       setDishSearchTerm("");
//     }
//   }, [showDishSelectorModal]);

//   const updateMenu = (updatedMenu: Menu) => {
//     const updatedMenus = menus.map((menu) =>
//       menu.id === updatedMenu.id ? updatedMenu : menu
//     );
//     setMenus(updatedMenus);
//     setSelectedMenu(updatedMenu);
//   };

//   const removeUndefinedFields = (obj: any) => {
//     const cleanedObj: any = {};
//     Object.keys(obj).forEach((key) => {
//       if (obj[key] !== undefined) {
//         cleanedObj[key] = obj[key];
//       }
//     });
//     return cleanedObj;
//   };

//   const { getMenus } = useFetchDatas();

//   const handleCreateMenu = async () => {
//     if (!newMenu.name || !newMenu.type) {
//       message.error("Le nom et le type du menu sont requis.");
//       return;
//     }

//     const menuData = {
//       name: newMenu.name || "",
//       type: newMenu.type as MenuType || MenuType.STANDARD,
//       description: newMenu.description || "",
//       dishes: newMenu.dishes || [],
//       imageUrl: newMenu.imageUrl,
//       isWeeklyMenu: newMenu.isWeeklyMenu,
//       weekOfYear: newMenu.weekOfYear,
//       weekStartDate: newMenu.weekStartDate,
//       isSpecial: newMenu.isSpecial,
//       isAvailable: false,
//       startDate: newMenu.startDate,
//       endDate: newMenu.endDate,
//     };

//     const cleanedMenuData = removeUndefinedFields(menuData);

//     try {
//       const menusCollectionRef = collection(db, "menus");
//       const nameQuery = query(menusCollectionRef, where("name", "==", cleanedMenuData.name));
//       const querySnapshot = await getDocs(nameQuery);

//       if (isCreatingMenu && selectedMenu) {
//         const existingMenuWithSameName = querySnapshot.docs.find(
//           (doc) => doc.id !== selectedMenu.id
//         );
//         if (existingMenuWithSameName) {
//           message.error("Un menu avec ce nom existe déjà.");
//           return;
//         }

//         const menuRef = doc(db, "menus", selectedMenu.id as string);
//         await updateDoc(menuRef, cleanedMenuData);
//         setMenus(
//           menus.map((menu) =>
//             menu.id === selectedMenu.id ? { ...menu, ...cleanedMenuData } : menu
//           )
//         );
//         setSelectedMenu({ ...selectedMenu, ...cleanedMenuData });
//         setIsCreatingMenu(false);
//         setShowCreateMenuModal(false);
//         setNewMenu({
//           name: "",
//           type: MenuType.STANDARD,
//           description: "",
//           dishes: [],
//           isAvailable: true,
//         });
//         message.success("Menu mis à jour avec succès");
//       } else {
//         if (!querySnapshot.empty) {
//           message.error("Un menu avec ce nom existe déjà.");
//           return;
//         }

//         const docRef = await addDoc(menusCollectionRef, cleanedMenuData);
//         const newMenuWithId = { id: docRef.id, ...cleanedMenuData };
//         setMenus([...menus, newMenuWithId]);
//         setIsCreatingMenu(false);
//         setShowCreateMenuModal(false);
//         setNewMenu({
//           name: "",
//           type: MenuType.STANDARD,
//           description: "",
//           dishes: [],
//           isAvailable: true,
//         });
//         message.success("Menu créé avec succès");
//       }
//       await getMenus();
//     } catch (error) {
//       console.error("Erreur lors de l'enregistrement du menu :", error);
//       message.error("Une erreur est survenue lors de l'enregistrement du menu.");
//     }
//   };

//   const { deleteMenu } = useDeleteDatas();

//   const handleDeleteMenu = (menuId: string) => {
//     Modal.confirm({
//       title: "Confirmer la suppression",
//       content: "Voulez-vous vraiment supprimer ce menu ? Cette action est irréversible.",
//       okText: "Supprimer",
//       okType: "danger",
//       cancelText: "Annuler",
//       onOk: async () => {
//         try {
//           await deleteMenu(menuId);
//           if (selectedMenu?.id === menuId) {
//             message.success("Menu effacé avec succès");
//             setSelectedMenu(null);
//             setShowMenuDetailsModal(false);
//           }
//         } catch (error) {
//           console.error("Erreur lors de la suppression du menu :", error);
//           message.error("Une erreur est survenue lors de la suppression du menu.");
//         }
//       },
//     });
//   };

//   const addDishesToMenu = async (newAssignments: DishAssignment[]) => {
//     Modal.confirm({
//       title: "Confirmer l'ajout des plats",
//       content: "Voulez-vous ajouter ces plats au menu ?",
//       onOk: async () => {
//         try {
//           if (selectedMenu) {
//             const existingAssignments: DishAssignment[] = selectedMenu.dishes || [];
//             const updatedAssignments = [...existingAssignments];
//             newAssignments.forEach((newAssignment) => {
//               const existingIndex = updatedAssignments.findIndex(
//                 (a) => a.date === newAssignment.date && a.mealType === newAssignment.mealType
//               );
//               if (existingIndex >= 0) {
//                 const existingDishIds = updatedAssignments[existingIndex].dishIds;
//                 updatedAssignments[existingIndex].dishIds = [
//                   ...existingDishIds,
//                   ...newAssignment.dishIds.filter((id) => !existingDishIds.includes(id)),
//                 ];
//               } else {
//                 updatedAssignments.push(newAssignment);
//               }
//             });
//             const updatedMenu = { ...selectedMenu, dishes: updatedAssignments };
//             const cleanedMenuData = removeUndefinedFields(updatedMenu);
//             const menuRef = doc(db, "menus", selectedMenu.id as string);
//             await updateDoc(menuRef, cleanedMenuData);
//             updateMenu(cleanedMenuData);
//             message.success("Plats ajoutés au menu avec succès");
//           } else if (isCreatingMenu) {
//             const updatedDishes = [...(newMenu.dishes || []), ...newAssignments];
//             setNewMenu({ ...newMenu, dishes: updatedDishes });
//             message.success("Plats ajoutés à la sélection avec succès");
//           }
//           await getMenus();
//         } catch (error) {
//           console.error("Erreur lors de l'ajout des plats au menu :", error);
//           message.error("Une erreur est survenue lors de l'ajout des plats.");
//         }
//       },
//     });
//   };

//   const handleMenuSelect = (menu: Menu) => {
//     setSelectedMenu(menu);
//     setShowMenuDetailsModal(true);
//     setIsCreatingMenu(false);
//   };

//   const getDishById = (dishId: string): Dish | undefined => {
//     return dishes.find((dish) => dish.id === dishId);
//   };

//   const duplicateMenu = async (menu: Menu) => {
//     const { id, ...menuWithoutId } = menu;
//     const duplicatedMenu: Partial<Menu> = {
//       ...menuWithoutId,
//       name: `${menu.name} (copie)`,
//     };
//     const cleanedMenuData = removeUndefinedFields(duplicatedMenu);

//     try {
//       const menusCollectionRef = collection(db, "menus");
//       const nameQuery = query(menusCollectionRef, where("name", "==", cleanedMenuData.name));
//       const querySnapshot = await getDocs(nameQuery);

//       if (!querySnapshot.empty) {
//         message.error("Un menu avec ce nom existe déjà.");
//         return;
//       }

//       const docRef = await addDoc(menusCollectionRef, cleanedMenuData);
//       const newMenuWithId = { id: docRef.id, ...cleanedMenuData };
//       setMenus([...menus, newMenuWithId]);
//       message.success("Menu dupliqué avec succès");
//     } catch (error) {
//       console.error("Erreur lors de la duplication du menu :", error);
//       message.error("Une erreur est survenue lors de la duplication du menu.");
//     }
//   };

//   const handleEditMenu = () => {
//     if (selectedMenu) {
//       setNewMenu({
//         id: selectedMenu.id,
//         name: selectedMenu.name,
//         type: selectedMenu.type,
//         description: selectedMenu.description,
//         dishes: selectedMenu.dishes,
//         isWeeklyMenu: selectedMenu.isWeeklyMenu,
//         weekOfYear: selectedMenu.weekOfYear,
//         weekStartDate: selectedMenu.weekStartDate,
//         isAvailable: selectedMenu.isAvailable,
//         isSpecial: selectedMenu.isSpecial,
//         startDate: selectedMenu.startDate ? firebaseTimestampToDate(selectedMenu.startDate)! : undefined,
//         endDate: selectedMenu.endDate ? firebaseTimestampToDate(selectedMenu.endDate)! : undefined,
//       });
//       setIsCreatingMenu(true);
//       setShowCreateMenuModal(true);
//       setShowMenuDetailsModal(false);
//     }
//   };

//   return (
//     <motion.div
//       className="space-y-8 p-6 w-full mx-auto"
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//     >
//       <MenuHeader
//         menuCount={menus.length}
//         categoryCount={categories.length}
//         showCharts={showCharts}
//         setShowCharts={setShowCharts}
//         onCreateMenu={() => {
//           setIsCreatingMenu(true);
//           setSelectedMenu(null);
//           setShowCreateMenuModal(true);
//           setNewMenu({
//             name: "",
//             type: MenuType.STANDARD,
//             description: "",
//             dishes: [],
//             isAvailable: true,
//           });
//         }}
//       />
//       <div className="flex border-b border-gray-200">
//         <button
//           className={`flex-1 py-3 px-4 font-medium text-center ${
//             activeTab === "all"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//           onClick={() => setActiveTab("all")}
//         >
//           Tous les menus
//         </button>
//         <button
//           className={`flex-1 py-3 px-4 font-medium text-center ${
//             activeTab === "special"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//           onClick={() => setActiveTab("special")}
//         >
//           Menus spéciaux
//         </button>
//       </div>
//       <MenuFilters
//         searchTerm={searchTerm}
//         setSearchTerm={setSearchTerm}
//         selectedMenuType={selectedMenuType}
//         setSelectedMenuType={setSelectedMenuType}
//         selectedActiveFilter={selectedActiveFilter}
//         setSelectedActiveFilter={setSelectedActiveFilter}
//         activeFilterCount={activeFilterCount}
//       />
//       <AnimatePresence mode="wait">
//         {showCharts ? (
//           <motion.div
//             className="bg-white rounded-xl shadow-md p-6"
//             key="charts"
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//           >
//             <MenuStats menus={filteredMenus} categories={categories} />
//           </motion.div>
//         ) : (
//           <motion.div className="space-y-4" key="list">
//             <MenuList
//               filteredMenus={filteredMenus}
//               selectedMenu={selectedMenu}
//               handleMenuSelect={handleMenuSelect}
//               duplicateMenu={duplicateMenu}
//               handleDeleteMenu={handleDeleteMenu}
//               setShowMenuDetailsModal={setShowMenuDetailsModal}
//               setMenus={setMenus}
//             />
//           </motion.div>
//         )}
//       </AnimatePresence>
//       {selectedMenu && (
//         <MenuDetailsModal
//           isOpen={showMenuDetailsModal}
//           onClose={() => {
//             setShowMenuDetailsModal(false);
//             setSelectedMenu(null);
//           }}
//           selectedMenu={selectedMenu}
//           categories={categories}
//           getDishById={getDishById}
//           updateMenu={updateMenu}
//           handleEditMenu={handleEditMenu}
//           setShowDishSelectorModal={() => {
//             setShowDishSelectorModal(true);
//             setShowMenuDetailsModal(false);
//           }}
//         />
//       )}
//       <CreateEditMenuModal
//         isOpen={showCreateMenuModal}
//         onClose={() => {
//           setShowCreateMenuModal(false);
//           if (!selectedMenu) {
//             setIsCreatingMenu(false);
//           }
//         }}
//         isEditing={isCreatingMenu && !!selectedMenu}
//         newMenu={newMenu}
//         setNewMenu={setNewMenu}
//         handleCreateMenu={handleCreateMenu}
//         getDishById={getDishById}
//         setShowDishSelectorModal={setShowDishSelectorModal}
//       />
//       <DishSelectorModal
//         isOpen={showDishSelectorModal}
//         onClose={() => {
//           setShowDishSelectorModal(false);
//         }}
//         existingDishes={selectedMenu?.dishes}
//         menuName={selectedMenu?.name || newMenu.name || ""}
//         filteredDishes={filteredDishes}
//         categories={categories}
//         addDishesToMenu={addDishesToMenu}
//         dishSearchTerm={dishSearchTerm}
//         setDishSearchTerm={setDishSearchTerm}
//         weekStartDate={selectedMenu?.weekStartDate || newMenu.weekStartDate}
//       />
//     </motion.div>
//   );
// };