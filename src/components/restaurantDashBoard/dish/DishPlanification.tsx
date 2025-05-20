// export const CalendarDish = () =>  {
//     return (
//       <div className="mt-8">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-lg font-bold">Planification hebdomadaire</h2>
//         <button className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-1 px-4 rounded-md">
//           Générer un plan
//         </button>
//       </div>
      
//       <div className="bg-white p-4 rounded-lg shadow-sm overflow-x-auto">
//         <table className="w-full min-w-max">
//           <thead>
//             <tr className="border-b">
//               <th className="py-2 px-4 text-left font-medium text-gray-600"></th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Lundi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Mardi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Mercredi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Jeudi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Vendredi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Samedi</th>
//               <th className="py-2 px-4 text-center font-medium text-gray-600">Dimanche</th>
//             </tr>
//           </thead>
//           <tbody>
//             {['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'].map((mealTime) => (
//               <tr key={mealTime} className="border-b">
//                 <td className="py-3 px-4 font-medium text-gray-600">{mealTime}</td>
//                 {[1, 2, 3, 4, 5, 6, 7].map((day) => (
//                   <td key={`${mealTime}-${day}`} className="py-2 px-2">
//                     <div className="bg-gray-50 rounded-lg p-2 h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-red-300 cursor-pointer transition-colors">
//                       {day === 1 && mealTime === 'Petit-déjeuner' && (
//                         <div className="flex flex-col items-center">
//                           <img 
//                             src="/api/placeholder/60/40" 
//                             alt="Meal" 
//                             className="w-12 h-8 rounded object-cover mb-1"
//                           />
//                           <span className="text-xs text-center">Smoothie protéiné</span>
//                         </div>
//                       )}
//                       {day === 2 && mealTime === 'Déjeuner' && (
//                         <div className="flex flex-col items-center">
//                           <img 
//                             src="/api/placeholder/60/40" 
//                             alt="Meal" 
//                             className="w-12 h-8 rounded object-cover mb-1"
//                           />
//                           <span className="text-xs text-center">Salade grecque</span>
//                         </div>
//                       )}
//                       {day === 4 && mealTime === 'Dîner' && (
//                         <div className="flex flex-col items-center">
//                           <img 
//                             src="/api/placeholder/60/40" 
//                             alt="Meal" 
//                             className="w-12 h-8 rounded object-cover mb-1"
//                           />
//                           <span className="text-xs text-center">Poitrine de dinde</span>
//                         </div>
//                       )}
//                       {!((day === 1 && mealTime === 'Petit-déjeuner') || 
//                          (day === 2 && mealTime === 'Déjeuner') || 
//                          (day === 4 && mealTime === 'Dîner')) && (
//                         <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
//                         </svg>
//                       )}
//                     </div>
//                   </td>
//                 ))}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//     )
// }