// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { User, Settings } from "lucide-react";
// import { useAuthStore } from "../../../store/useAuthStore";

// export const ChefProfile = () => {
//   const [activeTab, setActiveTab] = useState<"profile" | "settings">("profile");
//   const { user } = useAuthStore();

//   // Animation variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         when: "beforeChildren",
//         staggerChildren: 0.1,
//       },
//     },
//   };

//   // Default values for fields not in user object
//   const chefData = {
//     name: user?.displayName || "Chef Inconnu",
//     email: user?.email || "N/A",
//     photo: user?.providerData[0]?.photoURL || "https://via.placeholder.com/150",
//     bio: "Aucune biographie disponible. Mettez à jour votre profil pour ajouter une description.", // Placeholder
//     experience: 0, // Placeholder, fetch from backend if available
//     awards: [], // Placeholder, fetch from backend if available
//     signatureDishes: [], // Placeholder, fetch from backend if available
//     createdDishes: 0, // Placeholder, fetch from backend if available
//     totalOrders: 0, // Placeholder, fetch from backend if available
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="space-y-6"
//     >
//       {/* Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <h2 className="text-2xl font-bold text-gray-800">Profil du Chef</h2>
//           <p className="text-sm text-gray-500 mt-1">
//             Gérer les informations du chef cuisinier
//           </p>
//         </div>
//         {/* <motion.button
//           className="px-4 py-2 bg-red-600 text-white rounded-lg shadow-sm flex items-center"
//           whileHover={{ scale: 1.05, boxShadow: "0 4px 20px rgba(239, 68, 68, 0.3)" }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => setActiveTab("settings")}
//         >
//           <Settings size={16} className="mr-2" />
//           Modifier le profil
//         </motion.button> */}
//       </div>

//       {/* Navigation Tabs */}
//       <motion.div
//         className="bg-white rounded-lg shadow-lg overflow-hidden"
//         variants={containerVariants}
//         initial="hidden"
//         animate="visible"
//       >
//         <div className="flex border-b border-gray-200">
//           <button
//             onClick={() => setActiveTab("profile")}
//             className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//               activeTab === "profile"
//                 ? "text-red-600 border-b-2 border-red-600"
//                 : "text-gray-600 hover:bg-gray-50"
//             }`}
//           >
//             <User size={18} />
//             <span>Profil</span>
//           </button>
//           <button
//             onClick={() => setActiveTab("settings")}
//             className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//               activeTab === "settings"
//                 ? "text-red-600 border-b-2 border-red-600"
//                 : "text-gray-600 hover:bg-gray-50"
//             }`}
//           >
//             <Settings size={18} />
//             <span>Paramètres</span>
//           </button>
//         </div>

//         {/* Content */}
//         <div className="p-6">
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={activeTab}
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -20 }}
//               transition={{ duration: 0.3 }}
//               className="space-y-6"
//             >
//               {activeTab === "profile" && (
//                 <>
//                   <h3 className="text-lg font-medium text-gray-700">Profil du Chef</h3>
//                   <div className="flex flex-col sm:flex-row gap-6">
//                     <div className="flex-shrink-0">
//                       <img
//                         src={chefData.photo}
//                         alt={chefData.name}
//                         className="w-32 h-32 rounded-full object-cover shadow-sm"
//                       />
//                     </div>
//                     <div className="flex-1">
//                       <h4 className="text-xl font-semibold text-gray-800">{chefData.name}</h4>
//                       <p className="text-sm text-gray-500 mt-1">{chefData.email}</p>
//                       <p className="text-gray-600 mt-2">{chefData.bio}</p>
//                     </div>
//                   </div>
//                 </>
//               )}

//               {activeTab === "settings" && (
//                 <motion.div
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   transition={{ duration: 0.3 }}
//                   className="p-6 bg-white rounded-lg shadow-sm"
//                 >
//                   <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">
//                     Paramètres du Profil
//                   </h3>
//                   <div className="space-y-6">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
//                       <input
//                         type="text"
//                         defaultValue={chefData.name}
//                         className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 sm:text-sm transition-all duration-200"
//                         placeholder="Entrez le nom du chef"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
//                       <input
//                         type="email"
//                         defaultValue={chefData.email}
//                         className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 sm:text-sm transition-all duration-200"
//                         placeholder="Entrez l'email"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Biographie</label>
//                       <textarea
//                         defaultValue={chefData.bio}
//                         rows={4}
//                         className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 sm:text-sm transition-all duration-200"
//                         placeholder="Entrez la biographie du chef"
//                       />
//                     </div>
//                     <div className="space-y-2">
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
//                       <div className="flex items-center space-x-4">
//                         <div className="h-16 w-16 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
//                           {chefData.photo && (
//                             <img
//                               src={chefData.photo}
//                               alt="Aperçu"
//                               className="h-full w-full object-cover"
//                             />
//                           )}
//                           {!chefData.photo && (
//                             <div className="h-full w-full flex items-center justify-center">
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-8 w-8 text-gray-400"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   strokeWidth={2}
//                                   d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
//                                 />
//                               </svg>
//                             </div>
//                           )}
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             defaultValue={chefData.photo}
//                             className="block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 sm:text-sm transition-all duration-200"
//                             placeholder="Entrez l'URL de la photo"
//                           />
//                         </div>
//                       </div>
//                     </div>
//                     <div className="pt-4 flex justify-end space-x-3 border-t border-gray-100">
//                       <motion.button
//                         className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg shadow-sm font-medium"
//                         whileHover={{ scale: 1.02, backgroundColor: "#e5e7eb" }}
//                         whileTap={{ scale: 0.98 }}
//                       >
//                         Annuler
//                       </motion.button>
//                       <motion.button
//                         className="px-6 py-2 bg-red-600 text-white rounded-lg shadow-sm font-medium flex items-center"
//                         whileHover={{
//                           scale: 1.02,
//                           boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)",
//                         }}
//                         whileTap={{ scale: 0.98 }}
                  
//                       >
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           className="h-5 w-5 mr-1"
//                           fill="none"
//                           viewBox="0 0 24 24"
//                           stroke="currentColor"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth={2}
//                             d="M5 13l4 4L19 7"
//                           />
//                         </svg>
//                         Enregistrer
//                       </motion.button>
//                     </div>
//                   </div>
//                 </motion.div>
//               )}
//             </motion.div>
//           </AnimatePresence>
//         </div>

//         {/* Insights */}
//         <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
//           <h4 className="font-medium text-gray-700 mb-2">Insights</h4>
//           <ul className="space-y-1 text-sm text-gray-600">
//             {activeTab === "profile" && (
//               <>
//                 <li>• Visualisez vos informations personnelles</li>
//               </>
//             )}
//             {activeTab === "settings" && (
//               <>
//                 <li>• Modifiez votre profil pour refléter votre identité</li>
//               </>
//             )}
//           </ul>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// };