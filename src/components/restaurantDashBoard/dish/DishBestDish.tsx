// import { Fragment, useRef, useState } from 'react';
// import { useDishStore } from '../../../store/dishStore';
// import { computeDishDifficulty, computeDishHealthScore, getDifficultyColor, getItemByCategorie } from '../../../common/utils';
// import { useIngredientStore } from '../../../store/ingredientsStore';
// import { DishDetailModal } from './DishDetailsModal';
// import { Dialog, Transition } from "@headlessui/react";
// import { motion } from "framer-motion";
// import { message } from 'antd';
// import { useDeleteDatas } from '../../../hooks/useDeleteData';
// import { AddDishModal } from './AddDishModal';
// import { Dish } from '../../../common/types';
// import { useCategoryStore } from '../../../store/categoryStore';

// const getFeaturedMeal = (dishes:Dish[]) => {
//   if (!dishes || dishes.length === 0) {
//     return null; // Retourne null si aucun plat n'est disponible
//   }

//   // Trouver le plat avec le orderCount le plus élevé
//   const maxOrderCountDish = dishes?.reduce((maxDish, currentDish) => {
//     return (currentDish.orderCount || 0) > (maxDish?.orderCount || 0) ? currentDish : maxDish;
//   }, dishes[0]);

//   // Si tous les orderCount sont 0 ou indéfinis, choisir un plat aléatoire
//   if (!maxOrderCountDish?.orderCount) {
//     const randomIndex = Math.floor(Math.random() * dishes.length);
//     return dishes[randomIndex];
//   }

//   return maxOrderCountDish;
// };


// export const BestDishDetails = () => {
//   const [isVisible, setIsVisible] = useState(true);
//   const { dishes } = useDishStore();

//   // Fonction pour sélectionner le plat avec le orderCount le plus élevé ou un plat aléatoire


//   const featuredMeal = useRef(getFeaturedMeal(dishes))
//   const [isDetailsOpen, setIsDetailsOpen] = useState(false);
//   const [isEditOpen, setIsEditOpen] = useState(false);
//   const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
//   const cancelButtonRef = useRef<HTMLButtonElement>(null);
//     const { deleteDish } = useDeleteDatas();
  

//   const handleDelete = async () => {
//     try {
//       await deleteDish(mealData.id);
//       setIsDeleteConfirmOpen(false);
//       setIsDetailsOpen(false);
//       message.success(`Plat "${mealData.name}" supprimé avec succès.`);
//     } catch (error) {
//       message.error("Erreur lors de la suppression du plat");
//       console.error(error);
//     }
//   };

//   const toggleVisibility = () => {
//     setIsVisible(!isVisible);
//   };

//   const {categories} = useCategoryStore()
//   // Si aucun plat n'est disponible, afficher un message
//   if (!featuredMeal?.current) {
//     return null
//   }



//   // Mapper les propriétés de Dish aux propriétés attendues par le composant
//   const mealData = {
//     image: featuredMeal?.current?.imageUrl || 'https://via.placeholder.com/150', // Image par défaut si absente
//     mealType: getItemByCategorie(featuredMeal?.current?.categoryId,categories), // Utiliser le premier tag ou une valeur par défaut
//     rating: featuredMeal?.current?.averageRating || 0,
//     totalRatings: featuredMeal?.current?.ratingCount || 0,
//     scoreDesante: featuredMeal?.current?.nutritionalInfo?.vitamins ? 80 : 50, // Estimation basée sur la présence de vitamines
//     dureeDecuisson: featuredMeal?.current?.preparationTime || 30, // Valeur par défaut si absente
//     nombreEtapes: featuredMeal?.current?.ingredients?.length || 5, // Estimation basée sur le nombre d'ingrédients
//     calories: featuredMeal?.current?.nutritionalInfo?.calories || 0,
//     proteines: featuredMeal?.current?.nutritionalInfo?.proteins || 0,
//     graisses: featuredMeal?.current?.nutritionalInfo?.fats || 0,
//     ...featuredMeal?.current
//   };

//   const {ingredients} = useIngredientStore()

//   const difficultyColor = getDifficultyColor(computeDishDifficulty(mealData,ingredients))

//   return (
//     <div className="relative">
//             <AddDishModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} dish={mealData} />
      
//       {/* Bouton pour masquer/afficher */}
//       <button
//         onClick={toggleVisibility}
//         className="absolute top-2 right-2 bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-full focus:outline-none"
//         aria-label={isVisible ? 'Masquer le composant' : 'Afficher le composant'}
//       >
//         <svg
//           className="w-5 h-5"
//           fill="none"
//           stroke="currentColor"
//           viewBox="0 0 24 24"
//           xmlns="http://www.w3.org/2000/svg"
//         >
//           {isVisible ? (
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//             />
//           ) : (
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
//             />
//           )}
//         </svg>
//       </button>

//       <Transition appear show={isDeleteConfirmOpen} as={Fragment}>
//         <Dialog
//           as="div"
//           className="relative z-50"
//           onClose={() => setIsDeleteConfirmOpen(false)}
//           initialFocus={cancelButtonRef}
//         >
//           <Transition.Child
//             as={Fragment}
//             enter="ease-out duration-300"
//             enterFrom="opacity-0"
//             enterTo="opacity-100"
//             leave="ease-in duration-200"
//             leaveFrom="opacity-100"
//             leaveTo="opacity-0"
//           >
//             <div className="fixed inset-0 bg-black bg-opacity-50" />
//           </Transition.Child>

//           <div className="fixed inset-0 overflow-y-auto">
//             <div className="flex min-h-full items-center justify-center p-4 text-center">
//               <Transition.Child
//                 as={Fragment}
//                 enter="ease-out duration-300"
//                 enterFrom="opacity-0 scale-95"
//                 enterTo="opacity-100 scale-100"
//                 leave="ease-in duration-200"
//                 leaveFrom="opacity-100 scale-100"
//                 leaveTo="opacity-0 scale-95"
//               >
//                 <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-lg bg-white p-6 text-left align-middle shadow-xl transition-all">
//                   <Dialog.Title as="h3" className="text-lg font-semibold text-gray-800">
//                     Confirmer la suppression
//                   </Dialog.Title>
//                   <div className="mt-2">
//                     <p className="text-sm text-gray-600">
//                       Voulez-vous vraiment supprimer <strong>{mealData.name}</strong> ? Cette action est irréversible.
//                     </p>
//                   </div>

//                   <div className="mt-4 flex justify-end gap-3">
//                     <motion.button
//                       type="button"
//                       className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       onClick={() => setIsDeleteConfirmOpen(false)}
//                       ref={cancelButtonRef}
//                       aria-label="Annuler la suppression"
//                     >
//                       Annuler
//                     </motion.button>
//                     <motion.button
//                       type="button"
//                       className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       onClick={handleDelete}
//                       aria-label="Confirmer la suppression"
//                     >
//                       Supprimer
//                     </motion.button>
//                   </div>
//                 </Dialog.Panel>
//               </Transition.Child>
//             </div>
//           </div>
//         </Dialog>
//       </Transition>

//       {/* Contenu du composant, conditionnellement affiché */}
//       {isVisible && (
//         <div className="flex p-4 flex-col w-full justify-between gap-10 items-center md:flex-row">
//           <div className="flex w-[80%] flex-col p-4 items-center md:flex-row bg-[#f8f4f3] rounded-xl shadow-sm overflow-hidden mb-6">
//             <div className="w-full">
//               <img
//                 src={mealData.image}
//                 alt={mealData.name}
//                 className="max-w-xl rounded-md h-64 md:h-full object-cover"
//               />
//             </div>

//             <div className="md:w-full p-4 flex flex-col justify-between">
//               <div className=''>
//               <div className="w-auto h-20">
//               <h1 className="text-xl overflow-hidden line-clamp-2 font-bold text-gray-800 mb-2">{mealData.description}</h1>
//               </div>
//                 <div className="flex items-center mb-4">
//                   <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm mr-4">
//                     {mealData.mealType}
//                   </span>
//                   <div className="flex items-center">
//                     <span className="text-yellow-400">★</span>
//                     <span className="text-sm font-medium ml-1">
//                       {mealData.rating}/5 ({mealData.totalRatings} avis)
//                     </span>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4 mb-4">
//                   <div className="flex items-center">
//                     <div className="mr-3 text-gray-500">
//                       <svg
//                         className="w-5 h-5"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
//                         ></path>
//                       </svg>
//                     </div>
//                     <div>
//                       <div className={`text-xs text-${difficultyColor}`}>Difficulté</div>
//                       <div className="font-medium">{computeDishDifficulty(mealData,ingredients)}</div>
//                     </div>
//                   </div>

//                   <div className="flex items-center">
//                     <div className="mr-3 text-gray-500">
//                       <svg
//                         className="w-5 h-5"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
//                         ></path>
//                       </svg>
//                     </div>
//                     <div>
//                       <div className="text-xs text-gray-500">Score de santé</div>
//                       <div className="font-medium">{computeDishHealthScore(mealData,ingredients)}/10</div>
//                     </div>
//                   </div>

//                   <div className="flex items-center">
//                     <div className="mr-3 text-gray-500">
//                       <svg
//                         className="w-5 h-5"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         ></path>
//                       </svg>
//                     </div>
//                     <div>
//                       <div className="text-xs text-gray-500">Durée de cuisson</div>
//                       <div className="font-medium">{mealData.dureeDecuisson} minutes</div>
//                     </div>
//                   </div>

              
//                 </div>
//               </div>

//               <button onClick={()=>setIsDetailsOpen(true)} className="bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-6 rounded-md w-full mt-4">
//                 Details
//               </button>
//             </div>
//           </div>
//           <DishDetailModal
//         isOpen={isDetailsOpen}
//         onClose={()=>setIsDetailsOpen(false)}
//         dish={mealData}
//       />
//           <div className="flex flex-col gap-2">
//             <div className="bg-red-600 text-white p-3 rounded-lg shadow-md w-40">
//               <div className="text-xs font-light">Calories</div>
//               <div className="font-bold text-xl flex items-center">
//                 <span>{mealData.calories || "N/D"}</span>
//                 <span className="text-xs ml-1">kcal</span>
//               </div>
//             </div>

//             <div className="bg-amber-400 text-white p-3 rounded-lg shadow-md w-40">
//               <div className="text-xs font-light">Sucres</div>
//               <div className="font-bold text-xl flex items-center">
//                 <span>{featuredMeal?.current?.nutritionalInfo?.sugar || "N/D"}</span>
//                 <span className="text-xs ml-1">gr</span>
//               </div>
//             </div>

//             <div className="bg-orange-400 text-white p-3 rounded-lg shadow-md w-40">
//               <div className="text-xs font-light">Protéines</div>
//               <div className="font-bold text-xl flex items-center">
//                 <span>{mealData.proteines || "N/D"}</span>
//                 <span className="text-xs ml-1">gr</span>
//               </div>
//             </div>

//             <div className="bg-gray-200 text-gray-700 p-3 rounded-lg shadow-md w-40">
//               <div className="text-xs font-light">Graisses</div>
//               <div className="font-bold text-xl flex items-center">
//                 <span>{mealData.graisses || "N/D"}</span>
//                 <span className="text-xs ml-1">gr</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };