// import { AnimatePresence, motion } from "framer-motion";
// import { PenLine, AlertTriangle, Trash2, Info, MapPin, Image as ImageIcon } from "lucide-react";
// import { useState } from "react";
// import { db } from "../../../config/firebaseConfig";
// import { doc, deleteDoc } from "firebase/firestore";
// import { useIngredientStore } from "../../../store/ingredientsStore";
// import { message } from "antd";
// import { InventoryItem } from "../../../common/inventory";
// import { firebaseTimestampToDate, firebaseTimestampToDateFr } from "../../../common/utils";

// interface IngredientItemProps {
//   ingredient: InventoryItem;
//   index: number;
//   alertThreshold: number;
//   onEdit: () => void;
// }

// export const IngredientItem = ({ ingredient, index, alertThreshold, onEdit }: IngredientItemProps) => {
//   const [showDetails, setShowDetails] = useState(false);
//   const [showConfirmDelete, setShowConfirmDelete] = useState(false);
//   const { setIngredients, ingredients } = useIngredientStore();

//   const handleDelete = async () => {
//     if (showConfirmDelete) {
//       if (ingredient.id) {
//         try {
//           await deleteDoc(doc(db, "inventory", ingredient.id));
//           setIngredients(ingredients.filter((ing) => ing.id !== ingredient.id));
//           message.success("Élément supprimé");
//         } catch (error) {
//           console.error("Erreur lors de la suppression: ", error);
//           message.error("Erreur lors de la suppression");
//         }
//       }
//       setShowConfirmDelete(false);
//     } else {
//       setShowConfirmDelete(true);
//     }
//   };

//   const minQuantityValue = ingredient.minQuantity || alertThreshold;
//   const isLowStock = ingredient.quantity <= minQuantityValue;
//   const isOutOfStock = ingredient.quantity === 0;
//   const stockPercentage = minQuantityValue > 0 ? Math.min((ingredient.quantity / minQuantityValue) * 100, 100) : 100;

//   const expiryDate = ingredient.expiryDate instanceof Date
//     ? ingredient.expiryDate
//     : ingredient.expiryDate
//     ? firebaseTimestampToDate(ingredient.expiryDate)
//     : null;

//   const isExpiringSoon = expiryDate && expiryDate.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;
//   const isExpired = expiryDate && expiryDate.getTime() < Date.now();

//   const getExpiryText = () => {
//     if (!expiryDate) return null;
//     if (isExpired) {
//       return (
//         <span className="text-red-600 font-medium flex items-center">
//           <AlertTriangle size={12} className="mr-1" />
//           Expiré
//         </span>
//       );
//     }
//     if (isExpiringSoon) {
//       return (
//         <span className="text-orange-600 font-medium flex items-center">
//           <AlertTriangle size={12} className="mr-1" />
//           Expire bientôt
//         </span>
//       );
//     }
//     return (
//       <span className="text-gray-600 text-xs">
//         Expire {firebaseTimestampToDateFr(expiryDate)}
//       </span>
//     );
//   };

//   const getStockStatusColor = () => {
//     if (isOutOfStock) return "bg-red-500";
//     if (isLowStock) return "bg-orange-400";
//     return "bg-green-500";
//   };

//   return (
//     <motion.div
//       className={`px-4 py-3 transition-colors ${showDetails ? "bg-gray-50" : "bg-white"}`}
//       initial={{ opacity: 0, x: -20 }}
//       animate={{ opacity: 1, x: 0 }}
//       exit={{ opacity: 0, x: 20 }}
//       transition={{ duration: 0.3, delay: index * 0.05 }}
//       layout
//       tabIndex={0}
//       onKeyDown={(e) => {
//         if (e.key === "Enter" || e.key === " ") {
//           setShowDetails(!showDetails);
//         }
//       }}
//     >
//       <div className="flex items-center justify-between">
//         <div className="flex items-center space-x-2 flex-1">
//           {ingredient.imageUrl ? (
//             <motion.img
//               src={ingredient.imageUrl}
//               alt={ingredient.name}
//               className="w-6 h-6 rounded-full object-cover"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ duration: 0.3 }}
//             />
//           ) : (
//             <motion.div
//               className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ duration: 0.3 }}
//             >
//               <ImageIcon size={12} className="text-gray-500" />
//             </motion.div>
//           )}
//           <div className="flex-1 min-w-0">
//             <button
//               className="text-sm font-medium text-gray-800 hover:text-red-600 truncate"
//               onClick={() => setShowDetails(!showDetails)}
//             >
//               {ingredient.name}
//             </button>
//             <div className="flex items-center space-x-2 text-xs text-gray-500">
//               <span>{ingredient.category}</span>
//               {getExpiryText()}
//             </div>
//             <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden mt-1">
//               <motion.div
//                 className={`h-full rounded-full ${getStockStatusColor()}`}
//                 initial={{ width: 0 }}
//                 animate={{ width: `${stockPercentage}%` }}
//                 transition={{ duration: 0.5 }}
//               />
//             </div>
//           </div>
//         </div>

//         <div className="flex items-center space-x-2">
//           <motion.div
//             className={`px-2 py-1 rounded text-xs flex items-center justify-center ${
//               isOutOfStock
//                 ? "bg-red-100 text-red-800"
//                 : isLowStock
//                 ? "bg-orange-100 text-orange-800"
//                 : "bg-green-100 text-green-800"
//             }`}
//             whileHover={{ scale: 1.05 }}
//           >
//             {isOutOfStock ? (
//               <span>Épuisé</span>
//             ) : (
//               <>
//                 <span>{ingredient.quantity}</span>
//                 <span className="ml-1">{ingredient.unit}</span>
//               </>
//             )}
//           </motion.div>

//           <div className="flex items-center space-x-1">
//             <motion.button
//               className="p-1 text-gray-500 hover:text-blue-600 rounded hover:bg-blue-50"
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.9 }}
//               onClick={onEdit}
//               title="Modifier"
//             >
//               <PenLine size={14} />
//             </motion.button>
//             <motion.button
//               className={`p-1 rounded ${
//                 showConfirmDelete
//                   ? "bg-red-100 text-red-600"
//                   : "text-gray-500 hover:text-red-600 hover:bg-red-50"
//               }`}
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.9 }}
//               onClick={handleDelete}
//               title={showConfirmDelete ? "Confirmer" : "Supprimer"}
//             >
//               <Trash2 size={14} />
//             </motion.button>
//             <motion.button
//               className={`p-1 rounded ${
//                 showDetails ? "bg-gray-200 text-gray-700" : "text-gray-500 hover:bg-gray-100"
//               }`}
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.9 }}
//               onClick={() => setShowDetails(!showDetails)}
//               title="Détails"
//             >
//               <Info size={14} />
//             </motion.button>
//           </div>
//         </div>
//       </div>

//       <AnimatePresence>
//         {showDetails && (
//           <motion.div
//             className="mt-2 pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs"
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: "auto" }}
//             exit={{ opacity: 0, height: 0 }}
//             transition={{ duration: 0.2 }}
//           >
//             <div>
//               <span className="text-gray-500">Type:</span>
//               <span className="ml-1 font-medium">{ingredient?.type?.charAt(0).toUpperCase() + ingredient?.type?.slice(1)}</span>
//             </div>
//             <div>
//               <span className="text-gray-500">Fournisseur:</span>
//               <span className="ml-1 font-medium">{ingredient?.supplier || "Non spécifié"}</span>
//             </div>
//             <div>
//               <span className="text-gray-500">Coût unitaire:</span>
//               <span className="ml-1 font-medium">
//                 {ingredient?.costPerUnit ? `${ingredient?.costPerUnit?.toFixed(2)} XOF` : "Non spécifié"}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500">Seuil d'alerte:</span>
//               <span className="ml-1 font-medium">
//                 {minQuantityValue} {ingredient?.unit}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500">Valeur stock:</span>
//               <span className="ml-1 font-medium">
//                 {ingredient?.costPerUnit
//                   ? `${(ingredient?.costPerUnit * ingredient?.quantity).toFixed(2)} XOF`
//                   : "Non calculable"}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500">Statut:</span>
//               <span className="ml-1 font-medium">{ingredient?.isActive ? "Actif" : "Inactif"}</span>
//             </div>
//             {ingredient?.imageUrl && (
//               <div>
//                 <span className="text-gray-500">Image:</span>
//                 <a href={ingredient?.imageUrl} target="_blank" rel="noopener noreferrer" className="ml-1 text-blue-600 hover:underline">
//                   Voir
//                 </a>
//               </div>
//             )}
//             {ingredient?.location && (
//               <div className="flex items-center">
//                 <MapPin size={12} className="text-gray-500 mr-1" />
//                 <span className="text-gray-500">Emplacement:</span>
//                 <span className="ml-1 font-medium">{ingredient?.location}</span>
//               </div>
//             )}
//             {ingredient?.description && (
//               <div className="col-span-3 mt-2 bg-gray-100 p-2 rounded">
//                 <span className="text-gray-500">Description:</span>
//                 <div className="mt-1 text-gray-800 text-xs">{ingredient?.description}</div>
//               </div>
//             )}
//             <div>
//               <span className="text-gray-500">Créé le:</span>
//               <span className="ml-1 font-medium">
//                 {firebaseTimestampToDateFr(ingredient?.createdAt)}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500">Mis à jour:</span>
//               <span className="ml-1 font-medium">
//                 {firebaseTimestampToDateFr(ingredient?.updatedAt)}
//               </span>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };