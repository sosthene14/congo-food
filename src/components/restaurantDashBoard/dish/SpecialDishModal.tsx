// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { X } from "lucide-react";
// import DatePicker from "react-datepicker";
// import { useDishStore } from "../../../store/dishStore";
// import { z } from "zod"; // Note: You'll need to install zod in your project
// import { specialMenuSchema } from "../../../schemas/specialMenuSchema";
// import { addDoc, collection } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";
// import { message } from "antd";


// interface SpecialMenuModalProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// export const SpecialMenuModal = ({ isOpen, onClose }: SpecialMenuModalProps) => {
//   const [name, setName] = useState("");
//   const [startDate, setStartDate] = useState<Date | null>(null);
//   const [endDate, setEndDate] = useState<Date | null>(null);
//   const [selectedDishes, setSelectedDishes] = useState<string[]>([]);
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const { dishes } = useDishStore();

//   const validateForm = (): boolean => {
//     try {
//       specialMenuSchema.parse({ name, startDate, endDate, selectedDishes });
//       setErrors({});
//       return true;
//     } catch (error) {
//       if (error instanceof z.ZodError) {
//         const formattedErrors: Record<string, string> = {};
//         error.errors.forEach((err) => {
//           const path = err.path.join('.');
//           formattedErrors[path] = err.message;
//         });
//         setErrors(formattedErrors);
//       }
//       return false;
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!validateForm()) {
//       return;
//     }
    
//  try {
//   await addDoc(collection(db, "menus"), {
//     name,
//     dishes: selectedDishes,
//     startDate,
//     endDate,
//   });
//        message.success("Plat special ajouté avec succès")
//        setName("");
//        setStartDate(null);
//        setEndDate(null);
//        setSelectedDishes([]);
//        onClose();
//      } catch (error) {
//      message.error("Erreur lors de l'enregistrement du plat:");
      
//      }
  
//   };

//   const toggleDish = (dishId: string) => {
//     setSelectedDishes((prev) =>
//       prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId]
//     );
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <motion.div
//           className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//           transition={{ duration: 0.3 }}
//         >
//           <motion.div
//             className="bg-white rounded-lg shadow-xl p-6 w-full max-w-xl relative"
//             initial={{ scale: 0, rotate: -180 }}
//             animate={{ scale: 1, rotate: 0 }}
//             exit={{ scale: 0, rotate: 180 }}
//             transition={{ duration: 0.5, type: "spring" }}
//           >
//             <motion.button
//               className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
//               onClick={onClose}
//               whileHover={{ rotate: 90 }}
//             >
//               <X size={20} />
//             </motion.button>
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">Créer un menu spécial</h2>
//             <form onSubmit={handleSubmit} className="space-y-4 w-full">
//               <motion.div initial={{ x: -100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
//                 <label className="block text-sm font-medium text-gray-700">Nom du menu</label>
//                 <input
//                   type="text"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className={`mt-1 w-full px-3 py-2 border ${errors["name"] ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500`}
//                   placeholder="ex. Menu de Noël"
//                 />
//                 {errors["name"] && (
//                   <p className="mt-1 text-sm text-red-600">{errors["name"]}</p>
//                 )}
//               </motion.div>
//               <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
//                 <label className="block text-sm font-medium text-gray-700">Date de début</label>
//                 <DatePicker
//                   selected={startDate}
//                   onChange={(date) => setStartDate(date) }
//                   className={`mt-1 w-full px-3 py-2 border ${errors["startDate"] ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm`}
//                   placeholderText="Sélectionner une date"
//                   dateFormat="dd/MM/yyyy"
//                 />
//                 {errors["startDate"] && (
//                   <p className="mt-1 text-sm text-red-600">{errors["startDate"]}</p>
//                 )}
//               </motion.div>
//               <motion.div initial={{ x: -100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
//                 <label className="block text-sm font-medium text-gray-700">Date de fin</label>
//                 <DatePicker
//                   selected={endDate}
//                   onChange={(date) => setEndDate(date)}
//                   className={`mt-1 w-full px-3 py-2 border ${errors["endDate"] ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm`}
//                   placeholderText="Sélectionner une date"
//                   dateFormat="dd/MM/yyyy"
//                   minDate={startDate as Date}
//                 />
//                 {errors["endDate"] && (
//                   <p className="mt-1 text-sm text-red-600">{errors["endDate"]}</p>
//                 )}
//               </motion.div>
//               <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
//                 <label className="block text-sm font-medium text-gray-700">Plats inclus</label>
//                 <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
//                   {dishes.map((dish) => (
//                     <div key={dish.id} className="flex items-center">
//                       <input
//                         type="checkbox"
//                         checked={selectedDishes.includes(dish.id)}
//                         onChange={() => toggleDish(dish.id)}
//                         className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
//                       />
//                       <label className="ml-2 text-sm text-gray-700">{dish.name}</label>
//                     </div>
//                   ))}
//                 </div>
//                 {errors["selectedDishes"] && (
//                   <p className="mt-1 text-sm text-red-600">{errors["selectedDishes"]}</p>
//                 )}
//               </motion.div>
//               <motion.button
//                 type="submit"
//                 className="w-full px-4 py-2 bg-red-600 text-white rounded-lg shadow-sm"
//                 whileHover={{ scale: 1.05, boxShadow: "0 4px 20px rgba(239, 68, 68, 0.3)" }}
//                 whileTap={{ scale: 0.95 }}
//                 initial={{ y: 20, opacity: 0 }}
//                 animate={{ y: 0, opacity: 1 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 Créer
//               </motion.button>
//             </form>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };