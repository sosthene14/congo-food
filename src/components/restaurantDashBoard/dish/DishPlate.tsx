// import { motion } from "framer-motion";
// import { DollarSign } from "lucide-react";
// import { Dish, Category } from "../../../common/types";

// interface DishDisplayProps {
//   dishes: Dish[];
//   categories: Category[];
// }

// export const DishDisplay = ({ dishes, categories }: DishDisplayProps) => {
//   return (
//     <motion.div
//       className="flex flex-col gap-6 p-6 bg-gray-50 rounded-lg"
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.3 }}
//     >
//       {dishes.length > 0 ? (
//         dishes.map((dish) => (
//           <div
//             key={dish.id}
//             className="flex flex-col sm:grid sm:grid-cols-2 gap-6 bg-white rounded-lg shadow-md p-6"
//           >
//             {/* Dish Details */}
//             <div className="max-w-md">
//               <div className="space-y-4">
//                 <h3 className="text-xl font-semibold text-gray-800">{dish.name}</h3>
//                 <p className="text-gray-600">{dish.description || "Aucune description"}</p>
//                 <div className="flex items-center gap-2">
//                   <DollarSign size={16} className="text-gray-500" />
//                   <span className="text-gray-800 font-medium">{dish.price.toFixed(2)} XOF</span>
//                 </div>
//                 <span className="inline-block text-xs bg-gray-100 text-gray-800 rounded px-2 py-1">
//                   {categories.find((c) => c.id === dish.categoryId)?.name || dish.categoryId}
//                 </span>
//               </div>
//             </div>

//             {/* Plate with Dish Image */}
          
//           </div>
//         ))
//       ) : (
//         <div className="bg-white rounded-lg shadow-md p-6 text-gray-500 text-center">
//           <p className="text-lg">Aucun plat disponible</p>
//           <p className="text-sm mt-2">Ajoutez des plats pour les afficher ici</p>
//         </div>
//       )}
//     </motion.div>
//   );
// };
