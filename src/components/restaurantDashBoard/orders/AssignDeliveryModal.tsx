// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { X, Star, Truck, MessageCircle, Clock } from "lucide-react";
// import { DeliveryPerson } from "../../../common/types";

// interface AssignDeliveryModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   orderId: string | null;
//   livreurs: DeliveryPerson[];
// }

// export const AssignDeliveryModal = ({ isOpen, onClose, orderId, livreurs }: AssignDeliveryModalProps) => {
//   const [selectedLivreurId, setSelectedLivreurId] = useState<string>("");
//   const [expandedLivreur, setExpandedLivreur] = useState<string | null>(null);

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (orderId && selectedLivreurId) {
//       onClose();
//     }
//   };

//   const toggleLivreurDetails = (livreurId: string,e:React.MouseEvent) => {
//     e.stopPropagation()
//     if (expandedLivreur === livreurId) {
//       setExpandedLivreur(null);
//     } else {
//       setExpandedLivreur(livreurId);
//     }
//   };

//   const renderStars = (notation: number) => {
//     const stars = [];
//     for (let i = 1; i <= 5; i++) {
//       stars.push(
//         <Star 
//           key={i} 
//           size={16} 
//           className={i <= notation ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} 
//         />
//       );
//     }
//     return stars;
//   };

//   const availableLivreurs = livreurs.filter(livreur => livreur.available);
//   const unavailableLivreurs = livreurs.filter(livreur => !livreur.available);

//   return (
//     <AnimatePresence>
//       {isOpen && orderId && (
//         <motion.div
//           className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//           transition={{ duration: 0.3 }}
//         >
//           <motion.div
//             className="bg-white rounded-lg shadow-xl p-6 w-full max-w-3xl relative max-h-[90vh] overflow-y-auto"
//             initial={{ scale: 0.9, opacity: 0 }}
//             animate={{ scale: 1, opacity: 1 }}
//             exit={{ scale: 0.9, opacity: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <motion.button
//               className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
//               onClick={onClose}
//               whileHover={{ rotate: 90 }}
//             >
//               <X size={20} />
//             </motion.button>
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">Assigner un livreur</h2>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <motion.div 
//                 initial={{ y: -10, opacity: 0 }} 
//                 animate={{ y: 0, opacity: 1 }} 
//                 transition={{ duration: 0.3 }}
//               >
//                 <h3 className="font-medium flex items-center mb-2">
//                   <span className="flex items-center text-green-600 mr-2">
//                     <Clock size={18} className="mr-1" /> Livreurs disponibles
//                   </span>
//                   <span className="text-sm text-gray-500">({availableLivreurs.length})</span>
//                 </h3>
                
//                 <div className="space-y-3">
//                   {availableLivreurs.length === 0 ? (
//                     <p className="text-gray-500 italic">Aucun livreur disponible</p>
//                   ) : (
//                     availableLivreurs.map((livreur) => (
//                       <div 
//                         key={livreur.id} 
//                         className={`border rounded-lg overflow-hidden transition-all ${
//                           selectedLivreurId === livreur.id ? "border-red-500 shadow-md" : "border-gray-200"
//                         }`}
//                       >
//                         <div 
//                           className="flex items-center p-3 cursor-pointer"
//                           onClick={(e) => {toggleLivreurDetails(livreur.id,e);}}
//                         >
//                           <div className="flex-shrink-0 mr-3">
//                             <img 
//                               src={livreur.avatar} 
//                               alt={livreur.name}
//                               className="w-12 h-12 rounded-full object-cover border-2 border-white"
//                               onError={(e) => {
//                                 e.currentTarget.src = "/api/placeholder/40/40";
//                               }}
//                             />
//                           </div>
//                           <div className="flex-grow">
//                             <div className="font-medium">{livreur.name}</div>
//                             <div className="flex items-center text-sm">
//                               <div className="flex mr-2">{renderStars(livreur.notation)}</div>
//                               <span className="mr-3">({livreur.notation.toFixed(1)})</span>
//                               <Truck size={14} className="mr-1" />
//                               <span>{livreur.totalDelivery} livraisons</span>
//                             </div>
//                           </div>
//                           <div>
//                             <input
//                               type="radio"
//                               name="livreur"
//                               value={livreur.id}
//                               checked={selectedLivreurId === livreur.id}
//                               onChange={() => setSelectedLivreurId(livreur.id)}
//                               className="w-5 h-5 accent-red-500 cursor-pointer"
//                               onClick={(e) => e.stopPropagation()}
//                             />
//                           </div>
//                         </div>
                        
//                         <div>
//                           {expandedLivreur === livreur.id && (
//                             <motion.div
//                               initial={{ height: 0, opacity: 0 }}
//                               animate={{ height: "auto", opacity: 1 }}
//                               exit={{ height: 0, opacity: 0 }}
//                               transition={{ duration: 0.3 }}
//                               className="border-t border-gray-200 bg-gray-50"
//                             >
//                               <div className="p-3">
//                                 <h4 className="flex items-center text-sm font-medium mb-2">
//                                   <MessageCircle size={16} className="mr-1" /> 
//                                   Commentaires récents
//                                 </h4>
//                                 {livreur.comment.length > 0 ? (
//                                   <ul className="text-sm space-y-2">
//                                     {livreur.comment.slice(0, 3).map((comment, index) => (
//                                       <li key={index} className="pb-2 border-b border-gray-100 last:border-0">
//                                         "{comment}"
//                                       </li>
//                                     ))}
//                                     {livreur.comment.length > 3 && (
//                                       <li className="text-xs text-gray-500">
//                                         + {livreur.comment.length - 3} autres commentaires
//                                       </li>
//                                     )}
//                                   </ul>
//                                 ) : (
//                                   <p className="text-sm text-gray-500 italic">Aucun commentaire</p>
//                                 )}
//                               </div>
//                             </motion.div>
//                           )}
//                         </div>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               </motion.div>
              
//               {unavailableLivreurs.length > 0 && (
//                 <motion.div 
//                   initial={{ y: -10, opacity: 0 }} 
//                   animate={{ y: 0, opacity: 1 }} 
//                   transition={{ duration: 0.3, delay: 0.1 }}
//                 >
//                   <h3 className="font-medium flex items-center mb-2">
//                     <span className="flex items-center text-gray-600 mr-2">
//                       <Clock size={18} className="mr-1" /> Livreurs indisponibles
//                     </span>
//                     <span className="text-sm text-gray-500">({unavailableLivreurs.length})</span>
//                   </h3>
                  
//                   <div className="space-y-3">
//                     {unavailableLivreurs.map((livreur) => (
//                       <div 
//                         key={livreur.id} 
//                         className="border border-gray-200 rounded-lg overflow-hidden opacity-70"
//                       >
//                         <div 
//                           className="flex items-center p-3 cursor-pointer"
//                           onClick={(e) => toggleLivreurDetails(livreur.id,e)}
//                         >
//                           <div className="flex-shrink-0 mr-3">
//                             <img 
//                               src={livreur.avatar} 
//                               alt={livreur.name}
//                               className="w-12 h-12 rounded-full object-cover border-2 border-white grayscale"
//                               onError={(e) => {
//                                 e.currentTarget.src = "/api/placeholder/40/40";
//                               }}
//                             />
//                           </div>
//                           <div className="flex-grow">
//                             <div className="font-medium">{livreur.name}</div>
//                             <div className="flex items-center text-sm">
//                               <div className="flex mr-2">{renderStars(livreur.notation)}</div>
//                               <span className="mr-3">({livreur.notation.toFixed(1)})</span>
//                               <Truck size={14} className="mr-1" />
//                               <span>{livreur.totalDelivery} livraisons</span>
//                             </div>
//                           </div>
//                           <div className="text-xs text-red-500 font-medium">
//                             Indisponible
//                           </div>
//                         </div>
                        
//                         <AnimatePresence>
//                           {expandedLivreur === livreur.id && (
//                             <motion.div
//                               initial={{ height: 0, opacity: 0 }}
//                               animate={{ height: "auto", opacity: 1 }}
//                               exit={{ height: 0, opacity: 0 }}
//                               transition={{ duration: 0.3 }}
//                               className="border-t border-gray-200 bg-gray-50"
//                             >
//                               <div className="p-3">
//                                 <h4 className="flex items-center text-sm font-medium mb-2">
//                                   <MessageCircle size={16} className="mr-1" /> 
//                                   Commentaires récents
//                                 </h4>
//                                 {livreur.comment.length > 0 ? (
//                                   <ul className="text-sm space-y-2">
//                                     {livreur.comment.slice(0, 3).map((comment, index) => (
//                                       <li key={index} className="pb-2 border-b border-gray-100 last:border-0">
//                                         "{comment}"
//                                       </li>
//                                     ))}
//                                     {livreur.comment.length > 3 && (
//                                       <li className="text-xs text-gray-500">
//                                         + {livreur.comment.length - 3} autres commentaires
//                                       </li>
//                                     )}
//                                   </ul>
//                                 ) : (
//                                   <p className="text-sm text-gray-500 italic">Aucun commentaire</p>
//                                 )}
//                               </div>
//                             </motion.div>
//                           )}
//                         </AnimatePresence>
//                       </div>
//                     ))}
//                   </div>
//                 </motion.div>
//               )}
              
//               {/* <motion.button
//               onClick={()=>onAssignDelivery(orderId,selectedLivreurId)}
//                 type="submit"
//                 className="w-full px-4 py-3 bg-red-600 text-white rounded-lg shadow-sm"
//                 whileHover={{ scale: 1.02, boxShadow: "0 4px 12px rgba(239, 68, 68, 0.2)" }}
//                 whileTap={{ scale: 0.98 }}
//                 initial={{ y: 10, opacity: 0 }}
//                 animate={{ y: 0, opacity: 1 }}
//                 transition={{ duration: 0.3 }}
//                 disabled={!selectedLivreurId}
//               >
//                 Assigner le livreur
//               </motion.button> */}
//             </form>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };