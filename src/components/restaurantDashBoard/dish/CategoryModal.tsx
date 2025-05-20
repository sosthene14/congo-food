// import { motion, AnimatePresence } from 'framer-motion';
// import { X, Upload } from 'lucide-react';
// import { useState, useEffect } from 'react';
// import { message } from 'antd';
// import { Category } from '../../../common/types';
// import { useCategoryStore } from '../../../store/categoryStore';


// interface CategoryModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   category?: Category;
// }

// export const CategoryModal = ({ isOpen, onClose, category }: CategoryModalProps) => {
//   const [name, setName] = useState(category?.name || '');
//   const [description, setDescription] = useState(category?.description || '');
//   const [isActive, setIsActive] = useState(category?.isActive ?? true);
//   const [imageFile, setImageFile] = useState<File | null>(null);
//   const [imagePreview, setImagePreview] = useState<string | null>(category?.imageUrl || null);
//   const { addCategory, updateCategory } = useCategoryStore();

//   useEffect(() => {
//     if (category) {
//       setName(category.name);
//       setDescription(category.description || '');
//       setIsActive(category.isActive);
//       setImagePreview(category.imageUrl || null);
//     } else {
//       setName('');
//       setDescription('');
//       setIsActive(true);
//       setImagePreview(null);
//       setImageFile(null);
//     }
//   }, [category]);

//   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       setImageFile(file);
//       setImagePreview(URL.createObjectURL(file));
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!name.trim()) {
//       message.error('Le nom de la catégorie est requis');
//       return;
//     }

//     try {
//       if (category) {
//         await updateCategory(category.id, {
//           name,
//           description,
//           isActive,
//           imageFile,
//         } as Category);
//       } else {
//         await addCategory({
//           name,
//           description,
//           isActive,
//           imageFile,
//         } as Category);
//       }
//       onClose();
//     } catch (error) {
//       message.error('Erreur lors de la sauvegarde de la catégorie');
//     }
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <motion.div
//           className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//         >
//           <motion.div
//             className="bg-white rounded-lg p-6 w-full max-w-md"
//             initial={{ scale: 0.9, y: 20 }}
//             animate={{ scale: 1, y: 0 }}
//             exit={{ scale: 0.9, y: 20 }}
//           >
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-lg font-semibold">
//                 {category ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
//               </h2>
//               <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//                 <X size={20} />
//               </button>
//             </div>

//             <form className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Nom</label>
//                 <input
//                   type="text"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                   placeholder="Ex. : Entrée"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Description</label>
//                 <textarea
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                   placeholder="Description de la catégorie"
//                   rows={3}
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Image</label>
//                 <div className="flex items-center space-x-4">
//                   {imagePreview && (
//                     <img
//                       src={imagePreview}
//                       alt="Aperçu"
//                       className="w-16 h-16 object-cover rounded"
//                     />
//                   )}
//                   <label className="cursor-pointer flex items-center px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
//                     <Upload size={16} className="mr-2" />
//                     Choisir une image
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageChange}
//                       className="hidden"
//                     />
//                   </label>
//                 </div>
//               </div>

//               <div>
//                 <label className="flex items-center space-x-2">
//                   <input
//                     type="checkbox"
//                     checked={isActive}
//                     onChange={(e) => setIsActive(e.target.checked)}
//                     className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
//                   />
//                   <span className="text-sm font-medium text-gray-700">Actif</span>
//                 </label>
//               </div>

//               <div className="flex justify-end space-x-2">
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
//                 >
//                   Annuler
//                 </button>
//                 <button
//                 onClick={handleSubmit}
//                   className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
//                 >
//                   {category ? 'Mettre à jour' : 'Ajouter'}
//                 </button>
//               </div>
//             </form>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };