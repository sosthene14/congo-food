// import { Category, Dish } from '../../../common/types';
// import { useCategoryStore } from '../../../store/categoryStore';
// import { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Switch, Transition } from '@headlessui/react';
// import { Grid, List } from 'lucide-react';
// import { computeDishHealthScore } from '../../../common/utils';
// import { useIngredientStore } from '../../../store/ingredientsStore';

// // Composant HealthScoreBar
// const HealthScoreBar = ({ score, max = 10 }: { score: number; max?: number }) => {
//   const dots = [];
//   for (let i = 0; i < max; i++) {
//     dots.push(
//       <div
//         key={i}
//         className={`w-2 h-2 rounded-full mx-0.5 ${i < score ? 'bg-orange-400' : 'bg-gray-200'}`}
//       />
//     );
//   }

//   return <div className="flex">{dots}</div>;
// };

// // Composant de pagination


// export const AllDishes = ({ dishes }: { dishes: Dish[] }) => {
//   const { categories } = useCategoryStore();
//   const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
//   const [currentPage, ] = useState(1);
//   const [itemsPerPage, ] = useState(12);
  

//   // Mapper categoryId à category.name
//   const getCategoryName = (categoryId: string) => {
//     const category = categories?.find((cat: Category) => cat.id == categoryId);
//     return category?.name || 'Non catégorisé';
//   };

//   // Mapper les plats
//   const mappedDishes = dishes.map((dish) => ({
//     image: dish.imageUrl || 'https://via.placeholder.com/150',
//     category: getCategoryName(dish.categoryId),
//     averageRating: dish.averageRating || 0,
//     calories: dish.nutritionalInfo?.calories || 0,
//     carbs: dish.nutritionalInfo?.carbs || 0,
//     protein: dish.nutritionalInfo?.proteins || 0,
//     fats: dish.nutritionalInfo?.fats || 0,
//     ...dish,
//     healthScore: dish.nutritionalInfo?.vitamins
//       ? Math.min(Math.round(dish.nutritionalInfo.calories / 100 + dish.nutritionalInfo.proteins / 5), 10)
//       : 5,
//   }));

//   // Calcul des données paginées
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = startIndex + itemsPerPage;
//   const currentItems = mappedDishes.slice(startIndex, endIndex);



//   // Animation variants pour framer-motion
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.1,
//       },
//     },
//   };

//   const itemVariants = {
//     hidden: { opacity: 0, y: 20 },
//     visible: { opacity: 1, y: 0 },
//   };

// const {ingredients} = useIngredientStore()

//   return (
//     <div className="space-y-4 w-full max-w-7xl mx-auto bg-white p-4 rounded-md">
//       {/* Header avec contrôles */}
//       <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
//         {/* Info sur le nombre total d'éléments */}
//         <div className="text-sm text-gray-600">
//           {mappedDishes.length} plats au total
//         </div>
        
//         {/* Switch pour basculer entre grille et liste */}
//         <div className="flex items-center gap-2">
//           <Switch.Group>
//             <div className="flex items-center gap-2">
//               <Switch
//                 checked={viewMode === 'grid'}
//                 onChange={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
//                 className={`${
//                   viewMode === 'grid' ? 'bg-blue-600' : 'bg-gray-200'
//                 } relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 ease-in-out`}
//               >
//                 <span
//                   className={`${
//                     viewMode === 'grid' ? 'translate-x-6' : 'translate-x-1'
//                   } inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 ease-in-out`}
//                 />
//               </Switch>
//               <div className="flex gap-2">
//                 <button
//                   onClick={() => setViewMode('grid')}
//                   className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-200' : 'bg-white'}`}
//                   title="Vue en grille"
//                 >
//                   <Grid className="text-gray-600" />
//                 </button>
//                 <button
//                   onClick={() => setViewMode('list')}
//                   className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-gray-200' : 'bg-white'}`}
//                   title="Vue en liste"
//                 >
//                   <List className="text-gray-600" />
//                 </button>
//               </div>
//             </div>
//           </Switch.Group>
//         </div>
//       </div>

//       {/* Transition entre les vues */}
//       <Transition
//         show={true}
//         as="div"
//         enter="transition-opacity duration-300"
//         enterFrom="opacity-0"
//         enterTo="opacity-100"
//         leave="transition-opacity duration-300"
//         leaveFrom="opacity-100"
//         leaveTo="opacity-0"
//       >
//         <motion.div
//           className={
//             viewMode === 'grid'
//               ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
//               : 'space-y-4'
//           }
//           variants={containerVariants}
//           initial="hidden"
//           animate="visible"
//         >
//           <AnimatePresence>
//             {currentItems.length > 0 && (
//               currentItems.map((meal) => (
//                 <motion.div
//                   key={meal.id}
//                   className={`bg-[#f8f4f3] p-4 rounded-lg shadow-sm ${
//                     viewMode === 'grid' ? 'flex flex-col' : 'flex flex-col sm:flex-row'
//                   }`}
//                   variants={itemVariants}
//                   layout
//                   transition={{ duration: 0.3 }}
//                 >
//                   <img
//                     src={meal.image}
//                     alt={meal.name}
//                     className={`${
//                       viewMode === 'grid'
//                         ? 'w-full h-48 rounded-lg object-cover mb-4'
//                         : 'w-full sm:w-32 sm:h-24 rounded-lg object-cover sm:mr-4 mb-4 sm:mb-0'
//                     }`}
//                   />
//                   <div className={viewMode === 'grid' ? 'flex-1' : 'flex-1'}>
//                     <div className="flex items-center gap-2 mb-1">
//                       <span className="bg-blue-100 text-blue-800 px-3 py-0.5 rounded-full text-xs">
//                         {meal.category}
//                       </span>
//                       <span className="text-gray-500 text-sm flex items-center">
//                         <svg
//                           className="w-4 h-4 mr-1 text-yellow-400"
//                           fill="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
//                         </svg>
//                         {meal.averageRating.toFixed(1) || 0}/5
//                       </span>
//                     </div>

//                     <h3 className="font-semibold text-lg mb-2">{meal.name}</h3>

//                     <div className="flex flex-wrap items-center gap-4 text-sm bg-white w-full justify-center p-4 rounded-md">
//                       <div className="flex items-center">
//                         <svg
//                           className="w-4 h-4 text-gray-500 mr-1"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
//                           ></path>
//                         </svg>
//                         {meal.calories} kcal
//                       </div>
//                       <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>
//                       <div className="flex items-center">
//                         <svg
//                           className="w-4 h-4 text-gray-500 mr-1"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
//                           ></path>
//                         </svg>
//                         {meal.carbs}g carbs
//                       </div>
//                       <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>
//                       <div className="flex items-center">
//                         <svg
//                           className="w-4 h-4 text-gray-500 mr-1"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
//                           ></path>
//                         </svg>
//                         {meal.protein}g protein
//                       </div>
//                       <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>
//                       <div className="flex items-center">
//                         <svg
//                           className="w-4 h-4 text-gray-500 mr-1"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
//                           ></path>
//                         </svg>
//                         {meal.fats}g fats
//                       </div>
//                     </div>
//                   </div>

//                   <div
//                     className={
//                       viewMode === 'grid'
//                         ? 'hidden'
//                         : 'flex flex-col items-end sm:ml-4 mt-4 sm:mt-0'
//                     }
//                   >
//                     <div className="flex items-center mb-1">
//                       <span className="text-sm font-medium mr-2">Score de santé: </span>
//                       <span className="font-semibold">{computeDishHealthScore(meal,ingredients)}/10</span>
//                     </div>
//                     <HealthScoreBar score={meal.healthScore || 0} />

//                     <div className="flex gap-2 mt-auto">
                 
//                       <button className="bg-red-600 text-white hover:bg-red-700 px-4 py-1 rounded-md text-sm font-medium">
//                       Details
//                       </button>
//                     </div>
//                   </div>
//                 </motion.div>
//               ))
//             )}
//           </AnimatePresence>
//         </motion.div>
//       </Transition>

    
//     </div>
//   );
// };