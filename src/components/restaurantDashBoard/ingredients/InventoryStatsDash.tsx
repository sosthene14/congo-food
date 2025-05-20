// import { AlertTriangleIcon, Carrot, List } from 'lucide-react';
// import { useIngredientStore } from '../../../store/ingredientsStore';

// // Interface InventoryItem (simplifiée)
// interface InventoryItem {
//   id: string;
//   name: string;
//   type: string;
//   unit: string;
//   quantity: number;
//   minQuantity: number;
//   costPerUnit: number;
//   category: string;
//   expiryDate?: Date | null;
//   isActive: boolean;
//   tags: string[];
// }

// // Fonction pour calculer les statistiques
// const calculateInventoryStats = (items: InventoryItem[]) => {
//   // Filtrer les éléments non pertinents (comme "placeholder")
//   const validItems = items.filter((item) => item.name !== "Collection inventory créée automatiquement");

//   // Nombre total d'ingrédients
//   const totalIngredients = validItems.length;

//   // Répartition par catégorie
//   const categoryCount = validItems.reduce((acc, item) => {
//     acc[item.category] = (acc[item.category] || 0) + 1;
//     return acc;
//   }, {} as Record<string, number>);

//   const sortedCategories = Object.entries(categoryCount)
//     .map(([category, count]) => ({ category, count }))
//     .sort((a, b) => b.count - a.count);

//   // Catégorie la plus représentée
//   const topCategory = sortedCategories[0];

//   // Ingrédients à faible niveau (quantity <= minQuantity)
//   const lowStockItems = validItems
//     .filter((item) => item.quantity <= item.minQuantity)
//     .slice(0, 5);

//   // Quantité totale par unité
//   const totalQuantityByUnit = validItems.reduce(
//     (acc, item) => {
//       if (item.unit === "kg") acc.kg += item.quantity;
//       else if (item.unit === "l") acc.l += item.quantity;
//       else if (item.unit === "piece") acc.piece += item.quantity;
//       return acc;
//     },
//     { kg: 0, l: 0, piece: 0 }
//   );

//   // Ingrédients inactifs
//   const inactiveItems = validItems.filter((item) => !item.isActive).length;

//   // Ingrédients sans coût défini
//   const noCostItems = validItems.filter((item) => item.costPerUnit === 0).length;

//   return {
//     totalIngredients,
//     sortedCategories,
//     topCategory,
//     lowStockItems,
//     totalQuantityByUnit,
//     inactiveItems,
//     noCostItems,
//   };
// };

// // Données (simulées ici, mais vous pouvez passer directement inventoryData)

// export const InventoryStatsDash = () => {

// const {ingredients} = useIngredientStore()

//     const inventoryStats = calculateInventoryStats(ingredients);

//   const {
//     totalIngredients,
//     sortedCategories,
//     topCategory,
//     lowStockItems,
//     inactiveItems,
//     noCostItems,
//   } = inventoryStats;

//   return (
//     <div className="flex flex-col p-6 bg-white rounded-lg shadow-md">
//       {/* Titre et nombre total d'ingrédients */}
//       <h2 className="text-sm font-semibold text-gray-600 uppercase mb-2">
//         Total des ingrédients
//       </h2>
//       <p className="text-3xl font-bold text-green-600 mb-6">{totalIngredients}</p>

//       {/* Quantité totale disponible */}
//       {/* <div className="flex items-center justify-between mb-4">
//         <div className="flex items-center">
//           <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full mr-3">
//             <Box className="text-gray-700 text-xl" />
//           </div>
//           <div>
//             <p className="text-sm font-medium text-gray-700">Stock total</p>
//             <p className="text-lg font-semibold text-gray-800">
//               {totalQuantityByUnit.kg} kg, {totalQuantityByUnit.l} l, {totalQuantityByUnit.piece} pièces
//             </p>
//           </div>
//         </div>
//       </div> */}

//       {/* Catégorie la plus représentée */}
//       <div className="flex items-center justify-between mb-4">
//         <div className="flex items-center">
//           <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full mr-3">
//             <List className="text-gray-700 text-xl" />
//           </div>
//           <div>
//             <p className="text-sm font-medium text-gray-700">Catégorie principale</p>
//             <p className="text-lg font-semibold text-gray-800">
//               {topCategory?.category} ({topCategory?.count} ingrédients)
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Répartition des 3 principales catégories */}
//       <div className="flex items-center justify-between mb-4">
//         <div className="flex items-center">
//           <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full mr-3">
//             <Carrot className="text-gray-700 text-xl" />
//           </div>
//           <div>
//             <p className="text-sm font-medium text-gray-700">Top 3 catégories</p>
//             {sortedCategories.slice(0, 3).map((cat, index) => (
//               <p key={index} className="text-sm text-gray-800">
//                 {cat.category}: {cat.count}
//               </p>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Ingrédients à faible niveau */}
//       <div className="flex items-center justify-between mb-4">
//         <div className="flex items-center">
//           <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full mr-3">
//             <AlertTriangleIcon className="text-red-500 text-xl" />
//           </div>
//           <div>
//             <p className="text-sm font-medium text-gray-700">Ingrédients à faible niveau</p>
//             {lowStockItems.length > 0 ? (
//               lowStockItems.map((item, index) => (
//                 <p key={index} className="text-sm text-gray-800">
//                   {item.name}: {item.quantity} {item.unit} (Seuil: {item.minQuantity})
//                 </p>
//               ))
//             ) : (
//               <p className="text-sm text-gray-800">Aucun ingrédient en dessous du seuil.</p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Autres données : Ingrédients inactifs et sans coût */}
//       <div className="flex items-center justify-between">
//         <div className="flex items-center">
//           <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full mr-3">
//             <List className="text-gray-700 text-xl" />
//           </div>
//           <div>
//             <p className="text-sm font-medium text-gray-700">Autres informations</p>
//             <p className="text-sm text-gray-800">Ingrédients inactifs: {inactiveItems}</p>
//             <p className="text-sm text-gray-800">Ingrédients sans coût: {noCostItems}</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

//  ;