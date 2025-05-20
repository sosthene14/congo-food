// import React, { useEffect, useState } from 'react';
// import { AnimatePresence, motion } from 'framer-motion';
// import { PenLine, Trash2, Info, Image as ImageIcon } from 'lucide-react';
// import { InventoryItem } from '../../../common/inventory';
// import { deleteDoc, doc } from 'firebase/firestore';
// import { db } from '../../../config/firebaseConfig';
// import { useIngredientStore } from '../../../store/ingredientsStore';
// import { message, Popconfirm } from 'antd';
// import { firebaseTimestampToDate, firebaseTimestampToDateFr } from '../../../common/utils';
// import { StockUpdateModal } from './StockUpdateModal';

// export default function ProductTable({ ingredients, alertThreshold = 2 }: { ingredients: InventoryItem[], alertThreshold?: number }) {
//   // Adapter les données au format attendu par ProductTable
//   const adaptedProducts: InventoryItem[] = ingredients.map((ingredient) => ({
//     id: ingredient.id,
//     name: ingredient.name,
//     image: ingredient.imageUrl || 'https://via.placeholder.com/150', // Image par défaut si imageUrl est absent
//     status: ingredient.quantity === 0 ? 'Épuisé' : ingredient.quantity <= (ingredient.minQuantity || alertThreshold) ? 'Stock faible' : 'En stock',
//     category: ingredient.category,
//     quantity: ingredient.quantity,
//     costPerUnit: ingredient.costPerUnit || 0,
//     unit: ingredient.unit,
//     expiryDate: ingredient.expiryDate,
//     minQuantity: ingredient.minQuantity,
//     maxQuantity: ingredient.maxQuantity, // Include maxQuantity
//     type: ingredient.type,
//     supplier: ingredient.supplier,
//     isActive: ingredient.isActive,
//     location: ingredient.location,
//     description: ingredient.description,
//     createdAt: ingredient.createdAt,
//     updatedAt: ingredient.updatedAt,
//   } as unknown as InventoryItem));

//   const [products, setProducts] = useState<InventoryItem[]>(adaptedProducts);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(3);
//   const [showConfirmDelete, setShowConfirmDelete] = useState<string | null>(null);
//   const [showDetails, setShowDetails] = useState<string | null>(null);
//   const { setIngredients } = useIngredientStore();
//   const [isStockModalOpen, setIsStockModalOpen] = useState(false);
//   const [selectedIngredient, setSelectedIngredient] = useState<string | null>(null);

//   // Mettre à jour les produits si les ingrédients changent
//   useEffect(() => {
//     setProducts(adaptedProducts);
//   }, [ingredients]);

//   // Calculer les produits à afficher sur la page actuelle
//   const indexOfLastProduct = currentPage * itemsPerPage;
//   const indexOfFirstProduct = indexOfLastProduct - itemsPerPage;
//   const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

//   // Changer de page
//   const handlePageChange = (page: number) => {
//     setCurrentPage(page);
//   };

//   // Changer le nombre d'éléments par page
//   const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     setItemsPerPage(parseInt(e.target.value));
//     setCurrentPage(1);
//   };

//   // Supprimer un produit
//   const handleDelete = async (ingredientId: string) => {
//     try {
//       await deleteDoc(doc(db, "inventory", ingredientId));
//       setIngredients(ingredients.filter((ing) => ing.id !== ingredientId));
//       setProducts(products.filter((product) => product.id !== ingredientId));
//       message.success("Élément supprimé");
//       setShowConfirmDelete(null);
//     } catch (error) {
//       console.error("Erreur lors de la suppression: ", error);
//       message.error("Erreur lors de la suppression");
//     }
//   };

//   // Fonctions pour la gestion du stock et de l'expiration
//   const getStockStatusColor = (product: InventoryItem) => {
//     const minQuantityValue = product.minQuantity || alertThreshold;
//     const isOutOfStock = product.quantity === 0;
//     const isLowStock = product.quantity <= minQuantityValue;
//     if (isOutOfStock) return "bg-red-500";
//     if (isLowStock) return "bg-orange-400";
//     return "bg-green-500";
//   };

//   const getStockPercentage = (product: InventoryItem) => {
//     if (product.maxQuantity && product.maxQuantity > 0) {
//       return Math.min((product.quantity / product.maxQuantity) * 100, 100);
//     }
//     return Math.min((product.quantity / 100) * 100, 100);
//   };

//   const getExpiryText = (product: InventoryItem) => {
//     const expiryDate = product.expiryDate instanceof Date
//       ? product.expiryDate
//       : product.expiryDate
//       ? firebaseTimestampToDate(product.expiryDate)
//       : null;

//     if (!expiryDate) return null;
//     const isExpired = expiryDate.getTime() < Date.now();
//     const isExpiringSoon = expiryDate.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;

//     if (isExpired) {
//       return (
//         <span className="text-red-600 font-medium flex items-center text-xs">
//           Expiré
//         </span>
//       );
//     }
//     if (isExpiringSoon) {
//       return (
//         <span className="text-orange-600 font-medium flex items-center text-xs">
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

//   // Calculer le nombre total de pages
//   const totalPages = Math.ceil(products.length / itemsPerPage);

//   return (
//     <div className="flex flex-col bg-white">
//       <StockUpdateModal
//         isOpen={isStockModalOpen}
//         onClose={() => setIsStockModalOpen(false)}
//         ingredientId={selectedIngredient}
//         alertThreshold={alertThreshold}
//       />
//       <div className="overflow-x-auto rounded-lg">
//         <table className="w-full text-left border-collapse">
//           <thead>
//             <tr className="bg-slate-100 border-b border-gray-200">
//               <th className="p-2 text-gray-500 font-normal text-sm">Produits</th>
//               <th className="p-2 text-gray-500 font-normal text-sm">Status</th>
//               <th className="p-2 text-gray-500 font-normal text-sm">Catégorie</th>
//               <th className="p-2 text-gray-500 font-normal text-sm">Quantité</th>
//               <th className="p-2 text-gray-500 font-normal text-sm">Prix</th>
//               <th className="p-2 text-gray-500 font-normal text-sm">Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {currentProducts?.map((product, index) => (
//               <motion.tr
//                 key={product.id}
//                 className="border-b border-gray-200"
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: 20 }}
//                 transition={{ duration: 0.3, delay: index * 0.05 }}
//                 layout
//               >
//                 <td className="p-2 border-r border-gray-200">
//                   <div className="flex items-center space-x-2">
//                     {product.image ? (
//                       <motion.img
//                         src={product.image}
//                         alt={product.name}
//                         className="w-10 h-10 rounded-full object-cover"
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ duration: 0.3 }}
//                       />
//                     ) : (
//                       <motion.div
//                         className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center"
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ duration: 0.3 }}
//                       >
//                         <ImageIcon size={12} className="text-gray-500" />
//                       </motion.div>
//                     )}
//                     <div className="flex-1 min-w-0">
//                       <button
//                         className="text-sm font-medium text-gray-800 hover:text-red-600 truncate"
//                         onClick={() => setShowDetails(showDetails === product.id ? null : product.id)}
//                       >
//                         {product.name}
//                       </button>
//                       <div className="flex items-center space-x-2 text-xs text-gray-500">
//                         <span>{product.category}</span>
//                         {getExpiryText(product)}
//                       </div>
//                       <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden mt-1">
//                         <motion.div
//                           className={`h-full rounded-full ${getStockStatusColor(product)}`}
//                           initial={{ width: 0 }}
//                           animate={{ width: `${getStockPercentage(product)}%` }}
//                           transition={{ duration: 0.5 }}
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 </td>
//                 <td className="p-2 border-r border-gray-200">
//                   <span
//                     className={`text-sm ${
//                       product.status === 'Épuisé'
//                         ? 'text-red-500'
//                         : product.status === 'Stock faible'
//                         ? 'text-orange-500'
//                         : 'text-green-500'
//                     }`}
//                   >
//                     {product.status}
//                   </span>
//                 </td>
//                 <td className="p-2 border-r border-gray-200 text-sm">{product.category}</td>
//                 <td className="p-2 border-r border-gray-200 text-sm">
//                   {product.quantity} {product.unit}
//                 </td>
//                 <td className="p-2 border-r border-gray-200 text-sm">{product.costPerUnit} FCFA</td>
//                 <td className="p-2">
//                   <div className="flex space-x-2">
//                     <motion.button
//                       className="p-1 text-gray-500 hover:text-blue-600 rounded hover:bg-blue-50"
//                       whileHover={{ scale: 1.1 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={() => {
//                         setSelectedIngredient(showDetails === product.id ? null : product.id),
//                         setIsStockModalOpen(true)
//                       }}
//                       title="Modifier"
//                     >
//                       <PenLine size={14} />
//                     </motion.button>
//                     <motion.button
//                       className={`p-1 rounded ${
//                         showConfirmDelete === product.id
//                           ? 'bg-red-100 text-red-600'
//                           : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
//                       }`}
//                       whileHover={{ scale: 1.1 }}
//                       whileTap={{ scale: 0.9 }}
//                       title={showConfirmDelete === product.id ? 'Confirmer' : 'Supprimer'}
//                     >
//                       <Popconfirm
//                         title="Voulez-vous vraiment supprimer cet ingrédient ?"
//                         onConfirm={() => handleDelete(product.id)}
//                         okText="Oui"
//                         cancelText="Non"
//                       >
//                         <Trash2 size={14} />
//                       </Popconfirm>
//                     </motion.button>
//                     <motion.button
//                       className={`p-1 rounded ${
//                         showDetails === product.id ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:bg-gray-100'
//                       }`}
//                       whileHover={{ scale: 1.1 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={() => setShowDetails(showDetails === product.id ? null : product.id)}
//                       title="Détails"
//                     >
//                       <Info size={14} />
//                     </motion.button>
//                   </div>
//                 </td>
//               </motion.tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Affichage des détails */}
//       {currentProducts?.map((product) => (
//         <AnimatePresence key={product.id}>
//           {showDetails === product.id && (
//             <motion.div
//               className="mt-2 pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs px-4"
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: 'auto' }}
//               exit={{ opacity: 0, height: 0 }}
//               transition={{ duration: 0.2 }}
//             >
//               <div>
//                 <span className="text-gray-500">Type:</span>
//                 <span className="ml-1 font-medium">
//                   {product?.type?.charAt(0).toUpperCase() + product?.type?.slice(1)}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Fournisseur:</span>
//                 <span className="ml-1 font-medium">{product?.supplier || 'Non spécifié'}</span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Coût unitaire:</span>
//                 <span className="ml-1 font-medium">
//                   {product?.costPerUnit ? `${product?.costPerUnit?.toFixed(2)} XOF` : 'Non spécifié'}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Seuil d'alerte:</span>
//                 <span className="ml-1 font-medium">
//                   {product?.minQuantity || alertThreshold} {product?.unit}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Quantité maximale:</span>
//                 <span className="ml-1 font-medium">
//                   {product?.maxQuantity} {product?.unit}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Valeur stock:</span>
//                 <span className="ml-1 font-medium">
//                   {product?.costPerUnit
//                     ? `${(product?.costPerUnit * product?.quantity).toFixed(2)} XOF`
//                     : 'Non calculable'}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Statut:</span>
//                 <span className="ml-1 font-medium">{product?.isActive ? 'Actif' : 'Inactif'}</span>
//               </div>
//               {product?.image && (
//                 <div>
//                   <span className="text-gray-500">Image:</span>
//                   <a href={product?.image} target="_blank" rel="noopener noreferrer" className="ml-1 text-blue-600 hover:underline">
//                     Voir
//                   </a>
//                 </div>
//               )}
//               {product?.location && (
//                 <div className="flex items-center">
//                   <span className="text-gray-500">Emplacement:</span>
//                   <span className="ml-1 font-medium">{product?.location}</span>
//                 </div>
//               )}
//               {product?.description && (
//                 <div className="col-span-3 mt-2 bg-gray-100 p-2 rounded">
//                   <span className="text-gray-500">Description:</span>
//                   <div className="mt-1 text-gray-800 text-xs">{product?.description}</div>
//                 </div>
//               )}
//               <div>
//                 <span className="text-gray-500">Créé le:</span>
//                 <span className="ml-1 font-medium">
//                   {firebaseTimestampToDateFr(product?.createdAt)}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-gray-500">Mis à jour:</span>
//                 <span className="ml-1 font-medium">
//                   {firebaseTimestampToDateFr(product?.updatedAt)}
//                 </span>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       ))}

//       {/* Pagination améliorée avec sélecteur d'éléments par page */}
//       <div className="flex justify-between items-center py-4 px-2">
//         <div className="flex items-center">
//           <span className="mr-2 text-sm text-gray-600">Afficher</span>
//           <select
//             value={itemsPerPage}
//             onChange={handleItemsPerPageChange}
//             className="border border-gray-300 rounded px-2 py-1 text-sm"
//           >
//             <option value="2">2</option>
//             <option value="3">3</option>
//             <option value="5">5</option>
//             <option value="10">10</option>
//           </select>
//           <span className="ml-2 text-sm text-gray-600">éléments par page</span>
//         </div>

//         <div className="flex items-center">
//           <span className="mr-4 text-sm text-gray-600">
//             {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, products.length)} sur{' '}
//             {products.length} produits
//           </span>

//           <div className="flex">
//             <button
//               onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
//               disabled={currentPage === 1}
//               className={`px-3 py-1 rounded-l border ${
//                 currentPage === 1
//                   ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
//                   : 'bg-white text-gray-600 hover:bg-gray-50'
//               }`}
//             >
//               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//                 <path
//                   fillRule="evenodd"
//                   d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             </button>

//             {Array.from({ length: totalPages }).map((_, index) => {
//               if (
//                 index === 0 ||
//                 index === totalPages - 1 ||
//                 (index >= currentPage - 2 && index <= currentPage + 0)
//               ) {
//                 return (
//                   <button
//                     key={index}
//                     onClick={() => handlePageChange(index + 1)}
//                     className={`px-3 py-1 border-t border-b border-r ${
//                       currentPage === index + 1
//                         ? 'bg-blue-500 text-white'
//                         : 'bg-white text-gray-600 hover:bg-gray-50'
//                     }`}
//                   >
//                     {index + 1}
//                   </button>
//                 );
//               } else if (index === currentPage - 3 || index === currentPage + 1) {
//                 return (
//                   <span
//                     key={index}
//                     className="px-3 py-1 border-t border-b border-r bg-white text-gray-600"
//                   >
//                     ...
//                   </span>
//                 );
//               }
//               return null;
//             })}

//             <button
//               onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
//               disabled={currentPage === totalPages}
//               className={`px-3 py-1 rounded-r border-t border-r border-b ${
//                 currentPage === totalPages
//                   ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
//                   : 'bg-white text-gray-600 hover:bg-gray-50'
//               }`}
//             >
//               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//                 <path
//                   fillRule="evenodd"
//                   d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }