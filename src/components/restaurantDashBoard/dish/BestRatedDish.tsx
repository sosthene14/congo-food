// import { useDishStore } from '../../../store/dishStore';
// const StarRating = ({ rating }: { rating: number }) => {
//     return (
//       <div className="flex items-center">
//         <span className="text-yellow-400">★</span>
//         <span className="text-sm font-medium ml-1">{rating}/5</span>
//       </div>
//     );
//   };
// export const BestRatedDish = () => {
//   const { dishes } = useDishStore();

//   // Sélectionner les 5 plats les mieux notés
//   const topRatedDishes = dishes
//     .filter((dish) => dish.averageRating !== undefined) // Exclure les plats sans note
//     .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0)) // Trier par averageRating décroissant
//     .slice(0, 5) // Prendre les 5 premiers
//     .map((dish) => ({
//       id: dish.id,
//       name: dish.name,
//       image: dish.imageUrl || 'https://via.placeholder.com/150', // Image par défaut si absente
//       rating: dish.averageRating || 0, // Note par défaut à 0 si absente
//     }));


//     if (topRatedDishes.length === 0) return null

//   return (
//     <div className="flex flex-col w-auto gap-4 mb-6 bg-[#f8f4f3] p-4 rounded-md">
//       {topRatedDishes.length > 0 && (
//         topRatedDishes.map((meal) => (
//           <div
//             key={meal.id}
//             className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-between"
//           >
//             <div className="flex items-center">
//               <img
//                 src={meal.image}
//                 alt={meal.name}
//                 className="w-16 h-16 rounded-lg object-cover mr-4"
//               />
//               <div>
//                 <h3 className="font-medium text-sm">{meal.name}</h3>
//                 {meal.rating && <StarRating rating={meal.rating} />}
//               </div>
//             </div>
//             <button className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium py-1 px-3 rounded-md">
//               Ajouter au menu
//             </button>
//           </div>
//         ))
//       )}
//     </div>
//   );
// };