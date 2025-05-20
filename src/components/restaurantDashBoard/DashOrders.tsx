// import { useState, useRef, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Search, FileText, ChevronDown, ChevronUp, X, Menu } from 'lucide-react';
// import { OrderDetailsModal } from './orders/OrderDetailsModal';
// import { QualityCheckModal } from './orders/QualityCheckModal';
// import { EditOrderModal } from './orders/EditOrderModal';
// import { message } from 'antd';
// import { mockOrders } from '../../mock/orders.mock';
// import { mockDishes } from '../../mock/dish.mock';
// import { OrderStatus, type Order } from '../../types/order';

// // Hook personnalisé pour détecter les clics à l'extérieur
// function useClickOutside<T extends HTMLElement>(ref: React.RefObject<T>, handler: () => void) {
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (ref.current && !ref.current.contains(event.target as Node)) {
//         handler();
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {/*  */
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [ref, handler]);
// }

// export default function OrdersList() {
//   const [activeTab, setActiveTab] = useState<'En attente'>('En attente');
//   const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
//   const [isVisible, setIsVisible] = useState(true);
//   const [searchQuery, setSearchQuery] = useState('');
//   const ordersListRef = useRef<HTMLDivElement>(null);
//   const  orders  = mockOrders;
//   const  dishes  = mockDishes;

//   // Hook pour cacher la liste en cas de clic à l'extérieur
//   useClickOutside(ordersListRef, () => setIsVisible(false));

//   // Convertir Timestamp Firestore en Date si nécessaire
  

//   // Filtrer les commandes selon l'onglet actif, la recherche, et la validité (items et status)
//   const filteredOrders = orders
//     ?.map(orders)
//     .filter((order) => {
//       // Vérifier que l'ordre est valide : doit avoir items non vide et status défini
//       const isValidOrder = order.items?.length > 0 && order.status !== undefined;
//       if (!isValidOrder) {
//         return false;
//       }

//       // Filtrage par onglet
//       let matchesTab = true;
//       if (activeTab === 'En attente') {
//         matchesTab = order.status === OrderStatus.PENDING;
//       } else if (activeTab === 'Effectuée') {
//         matchesTab =
//           order.status === OrderStatus.DELIVERED || order.status === OrderStatus.READY_FOR_DELIVERY;
//       }

//       // Filtrage par recherche
//       const matchesSearch =
//         searchQuery === '' ||
//         order?.clientId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         order?.id?.toLowerCase().includes(searchQuery.toLowerCase());

//       return matchesTab && matchesSearch;
//     });

//   // Mapper les statuts Firestore aux textes affichés
//   const getStatusText = (status: OrderStatus): string => {
//     const statusMap: { [key in OrderStatus]: string } = {
//       [OrderStatus.PENDING]: 'En attente',
//       [OrderStatus.PAID]: 'Payée',
//       [OrderStatus.PREPARING]: 'En préparation',
//       [OrderStatus.READY_FOR_DELIVERY]: 'Prête',
//       [OrderStatus.IN_DELIVERY]: 'En livraison',
//       [OrderStatus.DELIVERED]: 'Livrée',
//       [OrderStatus.CANCELLED]: 'Annulée',
//       [OrderStatus.MODIFIED]: 'Modifiée'
//     };
//     return statusMap[status];
//   };

//   // Déterminer la couleur du statut
//   const getStatusStyles = (status: OrderStatus): string => {
//     switch (status) {
//       case OrderStatus.PENDING:
//       case OrderStatus.PREPARING:
//       case OrderStatus.PAID:
//         return 'bg-yellow-100 text-yellow-700';
//       case OrderStatus.READY_FOR_DELIVERY:
//       case OrderStatus.DELIVERED:
//         return 'bg-green-100 text-green-700';
//       case OrderStatus.IN_DELIVERY:
//         return 'bg-blue-100 text-blue-700';
//       case OrderStatus.CANCELLED:
//       case OrderStatus.MODIFIED:
//         return 'bg-red-100 text-red-700';
//       default:
//         return 'bg-gray-100 text-gray-700';
//     }
//   };

//   const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [isQualityCheckModalOpen, setIsQualityCheckModalOpen] = useState(false);
//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);

//   const handleStatusChange = async (orderId: string, status: OrderStatus) => {
//     if (status === OrderStatus.READY_FOR_DELIVERY) {
//       const orderSnap = await getDoc(doc(db, 'orders', orderId));
//       const order = { id: orderSnap.id, ...orderSnap.data() } as Order;
//       if (order) {
//         setSelectedOrder(order as Order);
//         setIsQualityCheckModalOpen(true);
//       }
//     } else if (status === OrderStatus.PREPARING) {
//       const orderSnap = await getDoc(doc(db, 'orders', orderId));
//       if (!orderSnap.exists()) {
//         return;
//       }
//       const order = { id: orderSnap.id, ...orderSnap.data() } as Order;

//       try {
//         for (const item of order.items) {
//           const dishSnap = await getDoc(doc(db, 'dishes', item.dishId));
//           if (!dishSnap.exists()) {
//             continue;
//           }
//           const dish = { id: dishSnap.id, ...dishSnap.data() } as Dish;

//           for (const ingredient of dish.ingredients) {
//             if (!ingredient.id) {
//               console.error(`Ingredient insuffisants : ${ingredient.name}`);
//               continue;
//             }
//             const inventorySnap = await getDoc(doc(db, 'inventory', ingredient.id));
//             if (!inventorySnap.exists()) {
//               console.error(`Ingredient non trouvé pour : ${ingredient.name}`);
//               continue;
//             }
//             const inventoryItem = { id: inventorySnap.id, ...inventorySnap.data() } as InventoryItem;

//             const requiredQuantity = ingredient.quantity * item.quantity;
//             const convertedQuantity = convertUnits(
//               requiredQuantity,
//               ingredient.unit as InventoryUnit,
//               inventoryItem.unit
//             );

//             if (inventoryItem.quantity < convertedQuantity) {
//               throw new Error(`Ingredients insuffisants pour ${inventoryItem.name}`);
//             }

//             await updateDoc(doc(db, 'inventory', inventoryItem.id), {
//               quantity: inventoryItem.quantity - convertedQuantity,
//               updatedAt: new Date(),
//             });

//             const transaction: InventoryTransaction = {
//               id: '',
//               itemId: inventoryItem.id,
//               quantity: -convertedQuantity,
//               type: 'out',
//               reason: `Order ${orderId} preparation`,
//               relatedOrderId: orderId,
//               performedBy: 'system',
//               performedAt: new Date(),
//             };
//             await addDoc(collection(db, 'inventoryTransactions'), transaction);
//           }
//         }

//         await updateDoc(doc(db, 'orders', orderId), {
//           status,
//           preparingTime: status === OrderStatus.PREPARING ? new Date() : undefined,
//           updatedAt: new Date(),
//         });
//         message.success("Commande mise à jour avec succès");
//       } catch (error) {
//         console.error('Error processing inventory:', error);
//         throw error;
//       }
//     } else {
//       await updateDoc(doc(db, 'orders', orderId), {
//         status,
//         updatedAt: new Date(),
//       });
//     }
//   };

//   const handleOrderClick = (order: Order) => {
//     setSelectedOrder(order);
//     setIsDetailsModalOpen(true);
//   };

//   const handleQualityCheckConfirm = (orderId: string) => {
//     updateOrder(orderId, {
//       status: OrderStatus.READY_FOR_DELIVERY,
//       readyTime: Timestamp.fromDate(new Date()),
//     } as Order);
//     setIsQualityCheckModalOpen(false);
//     setSelectedOrder(null);
//   };

//   return (
//     <>
//       <EditOrderModal
//         isOpen={isEditModalOpen}
//         onClose={() => {
//           setIsEditModalOpen(false);
//           setSelectedOrder(null);
//         }}
//         order={selectedOrder as Order}
//       />
//       {selectedOrder && (
//         <QualityCheckModal
//           isOpen={isQualityCheckModalOpen}
//           onClose={() => {
//             setIsQualityCheckModalOpen(false);
//             setSelectedOrder(null);
//           }}
//           order={selectedOrder}
//           dishes={dishes}
//           onConfirm={handleQualityCheckConfirm}
//         />
//       )}
//       <OrderDetailsModal
//         isOpen={isDetailsModalOpen}
//         onClose={() => {
//           setIsDetailsModalOpen(false);
//           setSelectedOrder(null);
//         }}
//         order={selectedOrder as Order}
//         dishes={dishes}
//         onEdit={() => {
//           setIsDetailsModalOpen(false);
//           setIsEditModalOpen(true);
//         }}
//         onStatusChange={handleStatusChange}
//         deliveryPersons={[]}
//       />
//       {/* Bouton pour afficher la liste quand elle est cachée */}
//       <AnimatePresence>
//         {!isVisible && (
//           <motion.button
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: 20 }}
//             transition={{ duration: 0.3 }}
//             className="fixed right-8 top-20 z-[100] p-2 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600"
//             onClick={() => setIsVisible(true)}
//           >
//             <Menu className="h-6 w-6" />
//           </motion.button>
//         )}
//       </AnimatePresence>

//       {/* Liste des commandes */}
//       <AnimatePresence>
//         {isVisible && (
//           <motion.div
//             ref={ordersListRef}
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: 20 }}
//             transition={{ duration: 0.3 }}
//             className="fixed right-8 top-20 z-[100] w-[400px] bg-gray-100 p-4 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto"
//           >
//             {/* Bouton de fermeture */}
//             <button
//               className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
//               onClick={() => setIsVisible(false)}
//             >
//               <X className="h-5 w-5" />
//             </button>

//             {/* Onglets */}
//             <div className="flex justify-between border-b border-gray-300 mb-4">
//               {['En attente']?.map((tab) => (
//                 <button
//                   key={tab}
//                   className={`flex-1 py-2 text-sm font-medium text-gray-700 ${
//                     activeTab === tab
//                       ? 'border-b-2 border-red-500 text-red-600'
//                       : 'hover:text-red-600'
//                   }`}
//                   onClick={() => setActiveTab(tab as any)}
//                 >
//                   {tab}
//                 </button>
//               ))}
//             </div>

//             {/* Barre de recherche */}
//             <div className="relative mb-4">
//               <input
//                 type="text"
//                 placeholder="Rechercher par client ou ID"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-500"
//               />
//               <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
//             </div>

//             {/* Liste des commandes */}
//             <div className="space-y-4">
//               {filteredOrders.length === 0 ? (
//                 <p className="text-center text-gray-500">Aucune commande trouvée.</p>
//               ) : (
//                 filteredOrders?.map((order) => (
//                   <div
//                     onClick={() => handleOrderClick(order)}
//                     key={order.id}
//                     className="bg-white hover:bg-slate-50 transition-all duration-100 cursor-pointer rounded-lg shadow-md overflow-hidden"
//                   >
//                     <div className="p-4">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <h3 className="text-base font-semibold text-gray-800">
//                             Client: {order.clientId}
//                           </h3>
//                           <p className="text-xs text-gray-500">
//                             Commande ID: {order.id} |{' '}
//                             {order?.items?.reduce((sum, item) => sum + item.quantity, 0)} articles
//                           </p>
//                           <p className="text-base font-semibold text-gray-800">
//                             {order?.total?.toFixed(2)} XOF
//                           </p>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <span
//                             className={`text-xs font-medium px-2 py-1 rounded ${getStatusStyles(
//                               order.status
//                             )}`}
//                           >
//                             {getStatusText(order.status)}
//                           </span>
//                           <button className="text-gray-500 hover:text-gray-700">
//                             <FileText className="h-5 w-5" />
//                           </button>
//                           {(order.status === OrderStatus.PENDING ||
//                             order.status === OrderStatus.PREPARING ||
//                             order.status === OrderStatus.READY_FOR_DELIVERY ||
//                             order.status === OrderStatus.DELIVERED) && (
//                             <button
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 setExpandedOrder(expandedOrder === order.id ? null : order.id);
//                               }}
//                             >
//                               {expandedOrder === order.id ? (
//                                 <ChevronUp className="h-5 w-5 text-gray-500" />
//                               ) : (
//                                 <ChevronDown className="h-5 w-5 text-gray-500" />
//                               )}
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                       {order.specialInstructions && (
//                         <p className="text-xs text-gray-600 mt-2">
//                           Instructions: {order.specialInstructions}
//                         </p>
//                       )}
//                     </div>

//                     {/* Détails extensibles pour les commandes */}
//                     <AnimatePresence>
//                       {expandedOrder === order.id &&
//                         (order.status === OrderStatus.PENDING ||
//                           order.status === OrderStatus.PREPARING ||
//                           order.status === OrderStatus.READY_FOR_DELIVERY ||
//                           order.status === OrderStatus.DELIVERED) && (
//                           <motion.div
//                             initial={{ height: 0, opacity: 0 }}
//                             animate={{ height: 'auto', opacity: 1 }}
//                             exit={{ height: 0, opacity: 0 }}
//                             transition={{ duration: 0.3 }}
//                             className="bg-gray-50 p-4 border-t border-gray-200"
//                           >
//                             {order?.items?.map((item, index) => {
//                               const dish = dishes.find((d) => d.id === item.dishId);
//                               return (
//                                 <div
//                                   key={index}
//                                   className="flex items-center justify-between py-2"
//                                 >
//                                   <div className="flex items-center gap-2">
//                                     <img
//                                       src={dish?.imageUrl || '/api/placeholder/40/40'}
//                                       alt={dish?.name || 'Plat'}
//                                       className="h-10 w-10 rounded-full object-cover"
//                                     />
//                                     <span className="text-sm text-gray-700">
//                                       {dish?.name || 'Plat inconnu'} (x{item.quantity})
//                                       {item.customizations?.length ? (
//                                         <span className="text-xs text-gray-500">
//                                           {' '}
//                                           ({item.customizations
//                                             ?.map((c) => c.option)
//                                             .join(', ')})
//                                         </span>
//                                       ) : null}
//                                     </span>
//                                   </div>
//                                   <span className="text-sm font-medium text-gray-800">
//                                     {item.subtotal.toFixed(2)} XOF
//                                   </span>
//                                 </div>
//                               );
//                             })}
//                             {order.delivery?.address && (
//                               <p className="text-xs text-gray-600 mt-2">
//                                 Adresse: {order.delivery.address}
//                               </p>
//                             )}
//                           </motion.div>
//                         )}
//                     </AnimatePresence>
//                   </div>
//                 ))
//               )}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// }