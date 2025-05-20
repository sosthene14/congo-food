// import { useState, useEffect, Key } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Check, Calendar, MapPin } from 'lucide-react';
// import Select, { MultiValue } from 'react-select';
// import { Modal, message, Spin } from 'antd';
// import { db } from '../../../config/firebaseConfig';
// import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
// import { useIngredientStore } from '../../../store/ingredientsStore';
// import { categoriesIngr, InventoryItem, InventoryItemType, InventoryUnit, InventoryTransaction } from '../../../common/inventory';
// import { firebaseTimestampToDate, removeUndefinedValues, SUPPLIERS, tagOptions } from '../../../common/utils';

// interface StockUpdateModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   ingredientId: string | null;
//   alertThreshold: number;
// }

// export const StockUpdateModal = ({
//   isOpen,
//   onClose,
//   ingredientId,
//   alertThreshold,
// }: StockUpdateModalProps) => {
//   const [name, setName] = useState('');
//   const [quantity, setQuantity] = useState('');
//   const [type, setType] = useState<InventoryItemType>(InventoryItemType.INGREDIENT);
//   const [category, setCategory] = useState<string>(categoriesIngr[0] || '');
//   const [unit, setUnit] = useState<InventoryUnit>(InventoryUnit.PIECE);
//   const [minQuantity, setMinQuantity] = useState(alertThreshold?.toString());
//   const [maxQuantity, setMaxQuantity] = useState(''); // New state for maxQuantity
//   const [costPerUnit, setCostPerUnit] = useState('');
//   const [supplier, setSupplier] = useState('Autre');
//   const [location, setLocation] = useState('');
//   const [expiryDate, setExpiryDate] = useState('');
//   const [notes, setNotes] = useState('');
//   const [isActive, setIsActive] = useState(true);
//   const [tags, setTags] = useState<string[]>([]);
//   const [imageUrl, setImageUrl] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSuccess, setIsSuccess] = useState(false);
//   const [isAdvancedMode, setIsAdvancedMode] = useState(false);
//   const { ingredients, setIngredients } = useIngredientStore();

//   useEffect(() => {
//     if (isOpen) {
//       const ingredient = ingredients.find((ing) => ing.id === ingredientId);
//       if (ingredient) {
//         setName(ingredient.name);
//         setQuantity(ingredient?.quantity?.toString());
//         setType(ingredient.type);
//         setCategory(ingredient.category || categoriesIngr[0] || '');
//         setUnit(ingredient.unit);
//         setMinQuantity(ingredient?.minQuantity?.toString());
//         setMaxQuantity(ingredient?.maxQuantity?.toString() || ''); // Pre-fill maxQuantity
//         setCostPerUnit(ingredient?.costPerUnit?.toString() || '');
//         setSupplier(ingredient?.supplier || 'Autre');
//         setLocation(ingredient?.location || '');
//         setExpiryDate(
//           (ingredient.expiryDate
//             ? ingredient.expiryDate instanceof Date
//               ? ingredient.expiryDate.toISOString().split('T')[0]
//               : firebaseTimestampToDate(ingredient?.expiryDate)!.toISOString().split('T')[0]
//             : '') || ''
//         );
//         setNotes(ingredient.description || '');
//         setIsActive(ingredient.isActive);
//         setTags(ingredient.tags || []);
//         setImageUrl(ingredient.imageUrl || null);
//       } else {
//         setName('');
//         setQuantity('');
//         setType(InventoryItemType.INGREDIENT);
//         setCategory(categoriesIngr[0] || '');
//         setUnit(InventoryUnit.PIECE);
//         setMinQuantity(alertThreshold?.toString());
//         setMaxQuantity(''); // Reset maxQuantity for new item
//         setCostPerUnit('');
//         setSupplier('Autre');
//         setLocation('');
//         setExpiryDate('');
//         setNotes('');
//         setIsActive(true);
//         setTags([]);
//         setImageUrl(null);
//       }
//       setIsSuccess(false);
//       setIsAdvancedMode(false);
//       setIsLoading(false);
//     }
//   }, [isOpen, ingredientId, ingredients, alertThreshold]);

//   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         if (typeof reader.result === 'string') {
//           setImageUrl(reader.result);
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     e.stopPropagation();

//     if (
//       name.trim() &&
//       parseFloat(quantity) >= 0 &&
//       parseFloat(maxQuantity) > 0 &&
//       parseFloat(maxQuantity) >= parseFloat(minQuantity) &&
//       parseFloat(maxQuantity) >= parseFloat(quantity)
      
//     ) {
//       setIsLoading(true);
//       const ingredientData = {
//         name: name.trim(),
//         type, 
//         category,
//         unitType: '',
//         unit,
//         quantity: parseFloat(quantity) || 0,
//         minQuantity: parseInt(minQuantity) || alertThreshold,
//         maxQuantity: parseInt(maxQuantity), // Include maxQuantity
//         costPerUnit: parseFloat(costPerUnit) || 0,
//         supplier: supplier !== 'Autre' ? supplier : undefined,
//         location: location.trim() || undefined,
//         expiryDate: expiryDate ? new Date(expiryDate) : undefined,
//         description: notes.trim() || undefined,
//         createdAt: ingredientId
//           ? ingredients.find((ing) => ing.id === ingredientId)?.createdAt || new Date()
//           : new Date(),
//         updatedAt: new Date(),
//         isActive,
//         tags: tags.length > 0 ? tags : [],
//         imageUrl: imageUrl || undefined,
//       };

//       try {
//         if (!ingredientId) {
//           // Check for duplicate name
//           const nameExists = ingredients.some(
//             (ing) => ing?.name?.toLowerCase() === name?.trim()?.toLowerCase()
//           );
//           if (nameExists) {
//             message.error('Un élément avec ce nom existe déjà');
//             setIsLoading(false);
//             return;
//           }

//           // Add new inventory item
//           const docRef = await addDoc(
//             collection(db, 'inventory'),
//             removeUndefinedValues({
//               ...ingredientData,
//               createdAt: new Date(),
//               updatedAt: new Date(),
//               expiryDate: ingredientData.expiryDate || null,
//               tags: ingredientData.tags || [],
//               imageUrl: ingredientData.imageUrl || null,
//             })
//           );

//           // Create transaction for new item
//           const transaction: InventoryTransaction = {
//             id: '',
//             itemId: docRef.id,
//             quantity: ingredientData.quantity,
//             type: 'in',
//             reason: `Ajout de nouvel élément: ${name}`,
//             performedBy: 'system', // Replace with auth.currentUser?.uid if available
//             performedAt: new Date(),
//           };
//           await addDoc(collection(db, 'inventoryTransactions'), transaction);

//           // Update store
//           const newIngredient = { ...ingredientData, id: docRef.id };
//           setIngredients([...ingredients, newIngredient] as InventoryItem[]);
//           message.success('Élément ajouté avec succès');
//           setImageUrl(null);

//           setIsSuccess(true);
//           setTimeout(() => {
//             onClose();
//           }, 1000);
//         } else {
//           // Fetch existing ingredient
//           const ingredient = ingredients.find((ing) => ing.id === ingredientId);
//           if (!ingredient) {
//             throw new Error('Ingredient not found');
//           }

//           // Calculate quantity difference
//           const oldQuantity = ingredient.quantity;
//           const newQuantity = parseFloat(quantity) || 0;
//           const quantityDiff = newQuantity - oldQuantity;

//           // Update inventory item
//           await updateDoc(
//             doc(db, 'inventory', ingredient.id),
//             removeUndefinedValues({
//               ...ingredientData,
//               updatedAt: new Date(),
//               expiryDate: ingredientData.expiryDate || null,
//               tags: ingredientData.tags || [],
//               imageUrl: ingredientData.imageUrl || null,
//             })
//           );

//           // Create transaction for quantity change
//           if (quantityDiff !== 0) {
//             const transaction: InventoryTransaction = {
//               id: '',
//               itemId: ingredientId,
//               quantity: Math.abs(quantityDiff),
//               type: quantityDiff > 0 ? 'in' : 'out',
//               reason: `Mise à jour du stock: ${name}`,
//               performedBy: 'system', // Replace with auth.currentUser?.uid if available
//               performedAt: new Date(),
//             };
//             await addDoc(collection(db, 'inventoryTransactions'), transaction);
//           }

//           // Update store
//           setIngredients(
//             ingredients?.map((ing) =>
//               ing.id === ingredientId
//                 ? {
//                     ...ingredientData,
//                     id: ingredientId,
//                     image: ingredientData.imageUrl || "", // Fallback for image
//                     status: "active", // Default status
//                   }
//                 : ing
//             )
//           );
//           message.success('Élément mis à jour avec succès');
//           setImageUrl(null);
//           setIsSuccess(true);
//           setTimeout(() => {
//             onClose();
//           }, 1000);
//         }
//       } catch (error: any) {
//         console.error("Erreur lors de l'ajout/modification de l'élément: ", error);
//         message.error(error.message || "Erreur lors de l'ajout/modification de l'élément");
//       } finally {
//         setIsLoading(false);
//       }
//     } else {
//       message.error('Veuillez remplir tous les champs requis (nom, quantité, quantité maximale)');
//     }
//   };

//   const customSelectStyles = {
//     control: (provided: any) => ({
//       ...provided,
//       borderColor: '#d1d5db',
//       borderRadius: '0.5rem',
//       padding: '0.25rem',
//       boxShadow: 'none',
//       '&:hover': { borderColor: '#ef4444' },
//       '&:focus': { borderColor: '#ef4444', boxShadow: '0 0 0 2px rgba(239, 68, 68, 0.5)' },
//     }),
//     option: (provided: any, state: any) => ({
//       ...provided,
//       backgroundColor: state.isSelected ? '#ef4444' : state.isFocused ? '#f3f4f6' : 'white',
//       color: state.isSelected ? 'white' : '#1f2937',
//       '&:hover': { backgroundColor: '#f3f4f6' },
//     }),
//     menu: (provided: any) => ({
//       ...provided,
//       borderRadius: '0.5rem',
//       boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
//     }),
//     multiValue: (provided: any) => ({
//       ...provided,
//       backgroundColor: '#ef4444',
//       color: 'white',
//     }),
//     multiValueLabel: (provided: any) => ({
//       ...provided,
//       color: 'white',
//     }),
//     multiValueRemove: (provided: any) => ({
//       ...provided,
//       color: 'white',
//       '&:hover': {
//         backgroundColor: '#dc2626',
//         color: 'white',
//       },
//     }),
//   };

//   return (
//     <Modal
//       title={null}
//       open={isOpen}
//       onCancel={onClose}
//       footer={null}
//       width="max-w-5xl"
//       style={{ maxHeight: '90vh', overflowY: 'auto' }}
//       centered
//       bodyStyle={{ padding: '24px' }}
//     >
//       <div className="bg-white rounded-lg w-full">
//         <AnimatePresence mode="wait">
//           {isSuccess ? (
//             <motion.div
//               className="py-10 flex flex-col items-center justify-center"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//             >
//               <motion.div
//                 className="bg-green-100 p-3 rounded-full mb-4"
//                 initial={{ scale: 0 }}
//                 animate={{ scale: 1 }}
//                 transition={{ delay: 0.2, type: 'spring' }}
//               >
//                 <Check size={40} className="text-green-600" />
//               </motion.div>
//               <h3 className="text-xl font-medium text-gray-800">
//                 {ingredientId ? 'Stock mis à jour' : 'Élément ajouté'}
//               </h3>
//             </motion.div>
//           ) : (
//             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
//               <h2 className="text-xl font-semibold text-gray-800 mb-4">
//                 {ingredientId ? "Modifier l'élément" : "Ajouter un élément"}
//               </h2>

//               <form className="space-y-4 w-full">
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <motion.div
//                     initial={{ x: -50, opacity: 0 }}
//                     animate={{ x: 0, opacity: 1 }}
//                     transition={{ duration: 0.3 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">
//                       Nom de l'élément <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       value={name}
//                       onChange={(e) => setName(e.target.value)}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       placeholder="ex. Poulet"
//                       disabled={!!ingredientId || isLoading}
//                       required
//                     />
//                   </motion.div>

//                   <motion.div
//                     initial={{ x: 0, opacity: 0 }}
//                     animate={{ x: 0, opacity: 1 }}
//                     transition={{ duration: 0.3 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">Type</label>
//                     <select
//                       value={type}
//                       onChange={(e) => setType(e.target.value as InventoryItemType)}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       disabled={isLoading}
//                     >
//                       {Object.values(InventoryItemType).map((itemType) => (
//                         <option key={itemType} value={itemType}>
//                           {itemType.charAt(0).toUpperCase() + itemType.slice(1)}
//                         </option>
//                       ))}
//                     </select>
//                   </motion.div>

//                   <motion.div
//                     initial={{ x: 50, opacity: 0 }}
//                     animate={{ x: 0, opacity: 1 }}
//                     transition={{ duration: 0.3 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">Catégorie</label>
//                     <select
//                       value={category}
//                       onChange={(e) => setCategory(e.target.value)}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       disabled={isLoading}
//                     >
//                       {categoriesIngr.map((cat) => (
//                         <option key={cat} value={cat}>
//                           {cat}
//                         </option>
//                       ))}
//                     </select>
//                   </motion.div>
//                 </div>

//                 <motion.div
//                   initial={{ y: 20, opacity: 0 }}
//                   animate={{ y: 0, opacity: 1 }}
//                   transition={{ duration: 0.3, delay: 0.1 }}
//                 >
//                   <label className="block text-sm font-medium text-gray-700">Image</label>
//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={handleImageUpload}
//                     className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                     disabled={isLoading}
//                   />
//                   {imageUrl && (
//                     <div className="mt-2">
//                       <img
//                         src={imageUrl}
//                         alt="Prévisualisation"
//                         className="w-24 h-24 object-cover rounded-lg"
//                       />
//                     </div>
//                   )}
//                 </motion.div>

//                 <div className="grid grid-cols-1 gap-4">
//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.1 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">Unité</label>
//                     <select
//                       value={unit}
//                       onChange={(e) => setUnit(e.target.value as InventoryUnit)}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       disabled={isLoading}
//                     >
//                       {Object.values(InventoryUnit).map((unitOption) => (
//                         <option key={unitOption as Key} value={unitOption as string}>
//                           {unitOption}
//                         </option>
//                       ))}
//                     </select>
//                   </motion.div>

//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.2 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">
//                       Quantité actuelle <span className="text-red-500">*</span>
//                     </label>
//                     <div className="flex mt-1">
//                       <input
//                         type="number"
//                         value={quantity}
//                         onChange={(e) => setQuantity(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                         placeholder="ex. 10"
//                         min="0"
//                         step={
//                           unit === InventoryUnit.GRAM ||
//                           unit === InventoryUnit.KILOGRAM ||
//                           unit === InventoryUnit.LITER ||
//                           unit === InventoryUnit.MILLILITER
//                             ? '0.01'
//                             : '1'
//                         }
//                         required
//                         disabled={isLoading}
//                       />
//                       <div className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-600 text-sm">
//                         {unit}
//                       </div>
//                     </div>
//                   </motion.div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.3 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">
//                       Seuil d'alerte
//                     </label>
//                     <div className="relative mt-1 flex">
//                       <input
//                         type="number"
//                         value={minQuantity}
//                         onChange={(e) => setMinQuantity(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                         placeholder="ex. 2"
//                         min="0"
//                         step={
//                           unit === InventoryUnit.GRAM ||
//                           unit === InventoryUnit.KILOGRAM ||
//                           unit === InventoryUnit.LITER ||
//                           unit === InventoryUnit.MILLILITER
//                             ? '0.01'
//                             : '1'
//                         }
//                         disabled={isLoading}
//                       />
//                       <div className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-600 text-sm">
//                         {unit}
//                       </div>
//                     </div>
//                   </motion.div>

//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.4 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">
//                       Quantité maximale <span className="text-red-500">*</span>
//                     </label>
//                     <div className="relative mt-1 flex">
//                       <input
//                         type="number"
//                         value={maxQuantity}
//                         onChange={(e) => setMaxQuantity(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                         placeholder="ex. 50"
//                         min="1"
//                         step={
//                           unit === InventoryUnit.GRAM ||
//                           unit === InventoryUnit.KILOGRAM ||
//                           unit === InventoryUnit.LITER ||
//                           unit === InventoryUnit.MILLILITER
//                             ? '0.01'
//                             : '1'
//                         }
//                         required
//                         disabled={isLoading}
//                       />
//                       <div className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-600 text-sm">
//                         {unit}
//                       </div>
//                     </div>
//                   </motion.div>

//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.5 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">
//                       Coût unitaire (XOF)
//                     </label>
//                     <div className="relative mt-1 flex">
//                       <input
//                         type="number"
//                         value={costPerUnit}
//                         onChange={(e) => setCostPerUnit(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                         placeholder="ex. 4.50"
//                         min="0"
//                         step="0.01"
//                         disabled={isLoading}
//                       />
//                       <div className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-600 text-sm">
//                         / {unit}
//                       </div>
//                     </div>
//                   </motion.div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.6 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">Fournisseur</label>
//                     <select
//                       value={supplier}
//                       onChange={(e) => setSupplier(e.target.value)}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       disabled={isLoading}
//                     >
//                       {SUPPLIERS.map((sup) => (
//                         <option key={sup} value={sup}>
//                           {sup}
//                         </option>
//                       ))}
//                     </select>
//                   </motion.div>

//                   <motion.div
//                     initial={{ y: 20, opacity: 0 }}
//                     animate={{ y: 0, opacity: 1 }}
//                     transition={{ duration: 0.3, delay: 0.6 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-700">Statut</label>
//                     <select
//                       value={isActive ? 'active' : 'inactive'}
//                       onChange={(e) => setIsActive(e.target.value === 'active')}
//                       className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                       disabled={isLoading}
//                     >
//                       <option value="active">Actif</option>
//                       <option value="inactive">Inactif</option>
//                     </select>
//                   </motion.div>
//                 </div>

//                 <motion.button
//                   type="button"
//                   className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
//                   onClick={() => setIsAdvancedMode(!isAdvancedMode)}
//                   whileHover={{ backgroundColor: '#e5e7eb' }}
//                   disabled={isLoading}
//                 >
//                   {isAdvancedMode ? 'Masquer les options avancées' : "Afficher plus d'options"}
//                 </motion.button>

//                 <AnimatePresence>
//                   {isAdvancedMode && (
//                     <motion.div
//                       className="space-y-4"
//                       initial={{ opacity: 0, height: 0 }}
//                       animate={{ opacity: 1, height: 'auto' }}
//                       exit={{ opacity: 0, height: 0 }}
//                       transition={{ duration: 0.3 }}
//                     >
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 flex items-center">
//                             <MapPin size={16} className="mr-1" />
//                             Emplacement de stockage
//                           </label>
//                           <input
//                             type="text"
//                             value={location}
//                             onChange={(e) => setLocation(e.target.value)}
//                             className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                             placeholder="ex. Frigo 2, Étagère 3"
//                             disabled={isLoading}
//                           />
//                         </div>

//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 flex items-center">
//                             <Calendar size={16} className="mr-1" />
//                             Date d'expiration
//                           </label>
//                           <input
//                             type="date"
//                             value={expiryDate}
//                             onChange={(e) => setExpiryDate(e.target.value)}
//                             className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                             disabled={isLoading}
//                           />
//                         </div>
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700">Tags</label>
//                         <Select
//                           isMulti
//                           options={tagOptions}
//                           value={tagOptions.filter((option) => tags.includes(option.value))}
//                           onChange={(selected: MultiValue<typeof tagOptions[0]>) =>
//                             setTags(selected.map((option) => option.value))
//                           }
//                           className="mt-1"
//                           styles={customSelectStyles}
//                           placeholder="Sélectionner des tags..."
//                           isClearable
//                           isSearchable
//                           isDisabled={isLoading}
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700">Description</label>
//                         <textarea
//                           value={notes}
//                           onChange={(e) => setNotes(e.target.value)}
//                           className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
//                           placeholder="Notes ou description de l'élément..."
//                           rows={3}
//                           disabled={isLoading}
//                         ></textarea>
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>

//                 <motion.button
//                   type="button"
//                   className="w-full px-4 py-3 bg-red-600 text-white rounded-lg shadow-sm font-medium"
//                   whileHover={{ scale: 1.02, boxShadow: '0 4px 20px rgba(239, 68, 68, 0.3)' }}
//                   whileTap={{ scale: 0.98 }}
//                   initial={{ y: 20, opacity: 0 }}
//                   animate={{ y: 0, opacity: 1 }}
//                   transition={{ duration: 0.3, delay: 0.5 }}
//                   disabled={isLoading}
//                   onClick={handleSubmit}
//                 >
//                   <Spin spinning={isLoading} size="small">
//                     <span className={isLoading ? 'ml-2' : ''}>
//                       {ingredientId ? 'Mettre à jour' : "Ajouter l'élément"}
//                     </span>
//                   </Spin>
//                 </motion.button>
//               </form>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </Modal>
//   );
// };