
// import { motion } from "framer-motion";
// import { Plus, SlidersHorizontal, BarChart3 } from "lucide-react";

// interface MenuHeaderProps {
//   menuCount: number;
//   categoryCount: number;
//   showCharts: boolean;
//   setShowCharts: (value: boolean) => void;
//   onCreateMenu: () => void;
// }

// export const MenuHeader = ({
//   menuCount,
//   categoryCount,
//   showCharts,
//   setShowCharts,
//   onCreateMenu,
// }: MenuHeaderProps) => {
//   return (
//     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//       <div>
//         <h2 className="text-3xl font-bold text-gray-800">Gestion des menus</h2>
//         <p className="text-sm text-gray-500 mt-2">
//           {menuCount} menus • {categoryCount} catégories
//         </p>
//       </div>
//       <div className="flex justify-end items-end  gap-3">
//         <motion.button
//            className={`p-2 rounded-lg ${
//             showCharts ? "bg-gray-200" : "bg-red-600 text-white"
//           }`}
//           whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//           onClick={() => setShowCharts(false)}
//         >
//           <SlidersHorizontal size={20} className="mr-2" />
//         </motion.button>
//         <motion.button
//          className={`p-2 rounded-lg ${
//           showCharts ? "bg-red-600 text-white" : "bg-gray-200"
//         }`}
//           whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//           onClick={() => setShowCharts(true)}
//         >
//           <BarChart3 size={20} className="mr-2" />
//         </motion.button>
//         <motion.button
//           className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center"
//           whileHover={{ scale: 1.02 }}
//           whileTap={{ scale: 0.98 }}
//           onClick={onCreateMenu}
//         >
//           <Plus size={16} className="mr-2" />
//           Créer un menu
//         </motion.button>
//       </div>
//     </div>
//   );
// };
