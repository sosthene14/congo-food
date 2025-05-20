// import { useState, useMemo } from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
// } from "recharts";
// import { motion, AnimatePresence } from "framer-motion";
// import { PieChart as PieChartIcon, BarChart2, Layers, Calendar } from "lucide-react";
// import { Category, Menu, MenuType, DishAssignment } from "../../../common/types";
// import { firebaseTimestampToDate } from "../../../common/utils";
// import { useDishStore } from "../../../store/dishStore";
// import { Timestamp } from "firebase/firestore";

// interface DishData {
//   name: string;
//   dishCount: number;
//   unit: string;
// }

// interface MenuStatsProps {
//   menus: Menu[];
//   categories: Category[];
// }

// const COLORS = [
//   "#FF6384",
//   "#36A2EB",
//   "#FFCE56",
//   "#4BC0C0",
//   "#9966FF",
//   "#FF9F40",
//   "#8AC926",
//   "#1982C4",
//   "#FF595E",
// ];

// const STATUS_COLORS = {
//   active: "#36A2EB",
//   inactive: "#FFCE56",
// };

// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (active && payload && payload.length) {

//     // Use payload[0].name as fallback if label is undefined
//     const displayLabel = label || payload[0]?.name || "Unknown";
//     return (
//       <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
//         <p className="font-medium text-gray-800">{displayLabel}</p>
//         {payload.map((entry: any, index: number) => (
//           <p key={index} style={{ color: entry.color }} className="text-sm">
//             {`${entry.name || "Unknown"}: ${entry.value || 0} ${entry.unit || ""}`}
//           </p>
//         ))}
//       </div>
//     );
//   }
//   return null;
// };
// // Fonction utilitaire pour compter les plats uniques dans un menu
// const getUniqueDishesCount = (dishes: DishAssignment[]): number => {
//   if (!dishes || dishes.length === 0) return 0;
//   const uniqueDishIds = new Set(dishes.flatMap((assignment) => assignment.dishIds));
//   return uniqueDishIds.size;
// };

// // Fonction utilitaire pour obtenir tous les dishIds uniques dans une liste de menus
// const getTotalUniqueDishesCount = (menus: Menu[]): number => {
//   if (!menus || menus.length === 0) return 0;
//   const uniqueDishIds = new Set<string>();
//   menus.forEach((menu) => {
//     menu.dishes?.forEach((assignment) => {
//       assignment.dishIds.forEach((dishId) => uniqueDishIds.add(dishId));
//     });
//   });
//   return uniqueDishIds.size;
// };

// export const MenuStats = ({ menus, categories }: MenuStatsProps) => {
//   const [activeChart, setActiveChart] = useState<"type" | "topMenus" | "status" | "dishes">("type");
//   const { dishes } = useDishStore();

//   const isValidMenu = (menu: Menu): boolean => {
//     if (!menu.id || typeof menu.id !== "string") {
//       return false;
//     }
//     if (!menu.name || typeof menu.name !== "string" || menu.name.trim() === "") {
//       return false;
//     }
//     if (typeof menu.isAvailable !== "boolean") {
//       return false;
//     }
//     if (menu.type === MenuType.SPECIAL) {
//       if (!menu.startDate || !menu.endDate) {
//         console.warn(`Special menu "${menu.name}" invalid: Missing startDate or endDate`, menu);
//         return false;
//       }
//       const startDate = firebaseTimestampToDate(menu.startDate);
//       const endDate = firebaseTimestampToDate(menu.endDate);
//       if (isNaN(startDate?.getTime() as number) || isNaN(endDate?.getTime() as number)) {
//         return false;
//       }
//       if ((startDate || 0) > (endDate || 0)) {
//         return false;
//       }
//     }
//     return true;
//   };

//   const validMenus = menus.filter((menu) => isValidMenu(menu));

//   // Data preparation
//   const typeData = useMemo(() => {
//     const typeCounts: { [key in MenuType]?: number } = {};
//     Object.values(MenuType).forEach((type) => {
//       typeCounts[type] = validMenus.filter((menu) => menu.type === type).length;
//     });
//     return Object.entries(typeCounts)
//       .map(([name, value]) => ({
//         name,
//         menuCount: value,
//         unit: "menus",
//       }))
//       .filter((item) => item.menuCount > 0);
//   }, [validMenus]);

//   const topMenus = useMemo(() => {
//     return [...validMenus]
//       .sort((a, b) => getUniqueDishesCount(b.dishes) - getUniqueDishesCount(a.dishes))
//       .slice(0, 5)
//       .map((menu) => ({
//         name: menu.name,
//         value: getUniqueDishesCount(menu.dishes),
//         unit: "plats",
//       }));
//   }, [validMenus]);

//   const statusData = useMemo(() => {
//     const active = validMenus.filter((menu) => menu.isAvailable).length;
//     const inactive = validMenus.filter((menu) => !menu.isAvailable).length;
//     return [
//       { name: "Actif", value: active, fill: STATUS_COLORS.active },
//       { name: "Inactif", value: inactive, fill: STATUS_COLORS.inactive },
//     ].filter((item) => item.value > 0);
//   }, [validMenus]);

//   const dishesData = useMemo(() => {
//     if (!categories?.length ||  !dishes?.length) {
//       return [];
//     }

//     const dishCategoryMap = new Map<string, Set<string>>();
//     dishes.forEach((dish) => {
//       if (dish?.id && dish?.categoryId) {
//         if (!dishCategoryMap.has(dish.categoryId)) {
//           dishCategoryMap.set(dish.categoryId, new Set());
//         }
//         dishCategoryMap.get(dish.categoryId)!.add(dish.id);
//       }
//     });
//     const now = new Date();
//     const activeMenus = validMenus.filter((menu) => {
//       if (!menu?.id || !menu?.dishes?.length ) {
//         return false;
//       }
//       const startDate = menu.startDate
//         ? menu.startDate instanceof Timestamp
//           ? menu.startDate.toDate()
//           : "seconds" in menu.startDate
//           ? new Date(menu.startDate.seconds * 1000)
//           : new Date(menu.startDate)
//         : null;
//       const endDate = menu.endDate
//         ? menu.endDate instanceof Timestamp
//           ? menu.endDate.toDate()
//           : "seconds" in menu.endDate
//           ? new Date(menu.endDate.seconds * 1000)
//           : new Date(menu.endDate)
//         : null;
//       return (!startDate || startDate <= now) && (!endDate || endDate >= now);
//     });

//     return categories
//       .map((category): DishData | null => {
//         if (!category?.id || !category?.name) {
//           return null;
//         }

//         const categoryDishIds = dishCategoryMap.get(category.id) || new Set();
//         const validDishIds = new Set<string>();
//         activeMenus.forEach((menu) => {
//           menu.dishes?.forEach((assignment: DishAssignment) => {
//             assignment.dishIds.forEach((dishId) => {
//               if (categoryDishIds.has(dishId)) {
//                 validDishIds.add(dishId);
//               }
//             });
//           });
//         });

//         const dishCount = validDishIds.size;
//         if (dishCount === 0) {
//           return null;
//         }

//         return {
//           name: category.name,
//           dishCount,
//           unit: "plats",
//         };
//       })
//       .filter((item): item is DishData => item !== null);
//   }, [categories, validMenus, dishes]);

//   if (validMenus?.length === 0) {
//     return (
//       <div className="p-8 rounded-lg text-center">
//         <p className="text-gray-600">Aucun menu disponible pour générer des graphiques.</p>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       className="bg-white rounded-lg shadow overflow-hidden"
//       initial={{ scale: 0.95 }}
//       animate={{ scale: 1 }}
//       transition={{ duration: 0.3 }}
//     >
//       {/* Chart Navigation */}
//       <div className="flex border-b border-gray-200">
//         <button
//           onClick={() => setActiveChart("type")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "type"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <BarChart2 size={18} />
//           <span>Types de menus</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("topMenus")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "topMenus"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <PieChartIcon size={18} />
//           <span>Top Menus</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("status")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "status"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <Layers size={18} />
//           <span>Statut</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("dishes")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "dishes"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <Calendar size={18} />
//           <span>Plats par catégorie</span>
//         </button>
//       </div>

//       {/* Chart Container */}
//       <div className="p-4">
//         <AnimatePresence mode="wait">
//           <motion.div
//             key={activeChart}
//             className="h-80"
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             transition={{ duration: 0.3 }}
//           >
//             {activeChart === "type" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Menus par type</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <BarChart
//                     data={typeData}
//                     margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
//                     <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" />
//                     <YAxis />
//                     <Tooltip content={<CustomTooltip  />} />
//                     <Bar dataKey="menuCount" name="Nombre de menus" fill={COLORS[0]} barSize={30} radius={[4, 4, 0, 0]} />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </>
//             )}

//             {activeChart === "topMenus" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Menus avec le plus de plats</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <PieChart>
//                     <Pie
//                       data={topMenus}
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={60}
//                       outerRadius={80}
//                       dataKey="value"
//                       nameKey="name"
//                       label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
//                       labelLine={false}
//                     >
//                       {topMenus.map((_entry, index) => (
//                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                       ))}
//                     </Pie>
//                     <Tooltip content={<CustomTooltip />} />
//                     <Legend
//                       layout="horizontal"
//                       verticalAlign="bottom"
//                       align="center"
//                       formatter={(value) => <span style={{ fontSize: "0.8rem" }}>{value}</span>}
//                     />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </>
//             )}

//             {activeChart === "status" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Statut des menus</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <PieChart>
//                     <Pie
//                       data={statusData}
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={60}
//                       outerRadius={80}
//                       dataKey="value"
//                       nameKey="name"
//                       label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
//                       labelLine={false}
//                     >
//                       {statusData.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.fill} />
//                       ))}
//                     </Pie>
//                     <Tooltip content={<CustomTooltip />} />
//                     <Legend />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </>
//             )}

//             {activeChart === "dishes" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Plats par catégorie</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <BarChart
//                     data={dishesData}
//                     margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
//                     <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" />
//                     <YAxis />
//                     <Tooltip content={<CustomTooltip />} />
//                     <Bar dataKey="dishCount" name="Nombre de plats" fill={COLORS[4]} barSize={30} radius={[4, 4, 0, 0]} />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </>
//             )}
//           </motion.div>
//         </AnimatePresence>
//       </div>

//       {/* Chart Insights */}
//       <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
//         <h4 className="font-medium text-gray-700 mb-2">Insights</h4>
//         <ul className="space-y-1 text-sm text-gray-600">
//           {activeChart === "type" && (
//             <>
//               <li>• {typeData.length} types de menus</li>
//               <li>
//                 • Type le plus fréquent :{" "}
//                 {[...typeData].sort((a, b) => b.menuCount - a.menuCount)[0]?.name}
//               </li>
//               <li>
//                 • Nombre moyen de menus par type :{" "}
//                 {(validMenus.length / typeData.length).toFixed(1)}
//               </li>
//             </>
//           )}
//           {activeChart === "topMenus" && (
//             <>
//               <li>• {topMenus.length} menus les plus riches affichés</li>
//               <li>
//                 • Menu avec le plus de plats : {topMenus[0]?.name} ({topMenus[0]?.value}{" "}
//                 plats)
//               </li>
//               <li>
//                 • Total des plats uniques : {getTotalUniqueDishesCount(validMenus)}
//               </li>
//             </>
//           )}
//           {activeChart === "status" && (
//             <>
//               <li>
//                 • {Math.round((statusData.find((s) => s.name === "Actif")?.value || 0) /
//                     validMenus.length *
//                     100)}
//                 % des menus sont actifs
//               </li>
//               {(statusData.find((s) => s.name === "Inactif")?.value || 0) > 0 && (
//                 <li>• Action requise : activer ou supprimer les menus inactifs</li>
//               )}
//             </>
//           )}
//           {activeChart === "dishes" && (
//             <>
//               <li>
//                 • Catégorie avec le plus de plats :{" "}
//                 {[...dishesData].sort((a, b) => b.dishCount - a.dishCount)[0]?.name}
//               </li>
//               <li>
//                 • Nombre moyen de plats par catégorie :{" "}
//                 {(dishesData.reduce((sum, item) => sum + item.dishCount, 0) / dishesData.length).toFixed(1)}
//               </li>
//             </>
//           )}
//         </ul>
//       </div>

//       {/* KPI Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
//         <motion.div
//           className="bg-red-50 p-4 rounded-lg shadow text-center"
//           whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
//           transition={{ duration: 0.2 }}
//         >
//           <h5 className="text-md font-medium text-red-800">Total des menus</h5>
//           <p className="text-2xl font-bold text-red-600">{validMenus.length}</p>
//         </motion.div>
//         <motion.div
//           className="bg-orange-50 p-4 rounded-lg shadow text-center"
//           whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
//           transition={{ duration: 0.2 }}
//         >
//           <h5 className="text-md font-medium text-orange-800">Types de menus</h5>
//           <p className="text-2xl font-bold text-orange-600">{typeData.length}</p>
//         </motion.div>
//         <motion.div
//           className="bg-blue-50 p-4 rounded-lg shadow text-center"
//           whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
//           transition={{ duration: 0.2 }}
//         >
//           <h5 className="text-md font-medium text-blue-800">Menus actifs</h5>
//           <p className="text-2xl font-bold text-blue-600">
//             {validMenus.filter((menu) => menu.isAvailable).length}
//           </p>
//         </motion.div>
//         <motion.div
//           className="bg-green-50 p-4 rounded-lg shadow text-center"
//           whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
//           transition={{ duration: 0.2 }}
//         >
//           <h5 className="text-md font-medium text-green-800">Plats uniques</h5>
//           <p className="text-2xl font-bold text-green-600">
//             {getTotalUniqueDishesCount(validMenus)}
//           </p>
//         </motion.div>
//       </div>
//     </motion.div>
//   );
// };