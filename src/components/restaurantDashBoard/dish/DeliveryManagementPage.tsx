// import { motion, AnimatePresence } from "framer-motion";
// import { useState } from "react";
// import { useDishStore } from "../../../store/dishStore";
// import { useOrderStore } from "../../../store/orderStore";
// import { DeliveryItem } from "../DeliveryItem";


// export const DeliveryManagementPage = () => {
//   const { orders } = useOrderStore();
//   const { dishes } = useDishStore();
//   const [, setIsAssignModalOpen] = useState(false);
//   const [, setSelectedOrderId] = useState<string | null>(null);

//   const readyOrders = orders.filter((order) => order.status === "ready_for_delivery");

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="space-y-6"
//     >
//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <h2 className="text-xl font-semibold text-gray-800">Gestion des livraisons</h2>
//       </div>

//       {/* Delivery List */}
//       <motion.div
//         className="bg-white rounded-lg shadow overflow-hidden"
//         initial={{ scale: 0.95 }}
//         animate={{ scale: 1 }}
//         transition={{ duration: 0.3 }}
//       >
//         <div className="px-6 py-4 border-b border-gray-200">
//           <h3 className="text-lg font-medium text-gray-700">Commandes prêtes pour livraison</h3>
//         </div>
//         <div className="divide-y divide-gray-200">
//           <AnimatePresence>
//             {readyOrders.length > 0 ? (
//               readyOrders.map((order, index) => (
//                 <DeliveryItem
//                   key={order.id}
//                   order={order}
//                   dishes={dishes}
//                   livreurs={[]}
//                   index={index}
//                   onAssign={() => {
//                     setSelectedOrderId(order.id);
//                     setIsAssignModalOpen(true);
//                   }}
//                 />
//               ))
//             ) : (
//               <motion.p
//                 className="px-6 py-4 text-gray-500 text-sm"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 Aucune commande prête pour livraison.
//               </motion.p>
//             )}
//           </AnimatePresence>
//         </div>
//       </motion.div>

//     </motion.div>
//   );
// };