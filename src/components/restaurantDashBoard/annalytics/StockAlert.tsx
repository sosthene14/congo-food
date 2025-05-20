// //@ts-nocheck
// import { useState } from 'react';
// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
// import { InventoryItemType } from '../../../common/inventory';
// import { useIngredientStore } from '../../../store/ingredientsStore';
// import Select from 'react-select';
// import { ChevronDown, AlertCircle, RefreshCw } from 'lucide-react';

// // Styles pour React Select
// const selectStyles = {
//   control: (base) => ({
//     ...base,
//     borderRadius: '0.375rem',
//     borderColor: '#e2e8f0',
//     boxShadow: 'none',
//     '&:hover': {
//       borderColor: '#cbd5e1',
//     },
//     padding: '1px',
//     minHeight: '38px',
//   }),
//   option: (base, state) => ({
//     ...base,
//     backgroundColor: state.isSelected 
//       ? '#3b82f6' 
//       : state.isFocused 
//         ? '#e2e8f0'
//         : undefined,
//     color: state.isSelected ? 'white' : '#1e293b',
//     '&:active': {
//       backgroundColor: '#dbeafe',
//     },
//   }),
//   menu: (base) => ({
//     ...base,
//     borderRadius: '0.375rem',
//     overflow: 'hidden',
//     boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
//   }),
// };

// // Composant de tooltip personnalisé
// const CustomTooltip = ({ active, payload, label }) => {
//   if (active && payload && payload.length) {
//     const item = payload[0].payload;
//     return (
//       <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-md">
//         <p className="font-medium text-lg text-gray-800">{item.name}</p>
//         <p className="text-sm text-gray-600 mb-2">Catégorie: {item.category}</p>
//         <div className="space-y-2">
//           <div className="flex justify-between items-center">
//             <span className="text-sm">Stock actuel:</span>
//             <span className="font-semibold">{item?.current?.toLocaleString('fr-FR')} {item.unit}</span>
//           </div>
//           <div className="flex justify-between items-center">
//             <span className="text-sm">Seuil minimum:</span>
//             <span className="font-semibold">{item?.min?.toLocaleString('fr-FR')} {item.unit}</span>
//           </div>
//           <div className="flex justify-between items-center">
//             <span className="text-sm">Quantité maximale:</span>
//             <span className="font-semibold">{item?.max?.toLocaleString('fr-FR')} {item.unit}</span>
//           </div>
//           <div className="flex justify-between items-center pt-1 border-t border-gray-100">
//             <span className="text-sm">Niveau de stock:</span>
//             <span className={`font-semibold ${
//               item.percentage < 30 ? 'text-red-600' : 
//               item.percentage < 60 ? 'text-amber-500' : 
//               item.percentage < 90 ? 'text-emerald-600' :
//               'text-blue-600'
//             }`}>{item.percentage}%</span>
//           </div>
//         </div>
//       </div>
//     );
//   }
//   return null;
// };

// const StockLevelIndicator = ({ percentage }) => {
//   let bgColor = 'bg-blue-500';
//   let textColor = 'text-blue-700';
  
//   if (percentage < 30) {
//     bgColor = 'bg-red-500';
//     textColor = 'text-red-700';
//   } else if (percentage < 60) {
//     bgColor = 'bg-amber-500';
//     textColor = 'text-amber-700';
//   } else if (percentage < 90) {
//     bgColor = 'bg-emerald-500';
//     textColor = 'text-emerald-700';
//   }
  
//   return (
//     <div className="flex items-center">
//       <div className={`w-full bg-gray-200 rounded-full h-2`}>
//         <div 
//           className={`${bgColor} h-2 rounded-full`} 
//           style={{ width: `${Math.min(percentage, 100)}%` }}
//         ></div>
//       </div>
//       <span className={`ml-2 text-xs font-medium ${textColor}`}>{percentage}%</span>
//     </div>
//   );
// };

// const StockAlertDashboard = () => {
//   const { ingredients: inventoryItems } = useIngredientStore();
//   const [filterType, setFilterType] = useState('all');
//   const [sortBy, setSortBy] = useState('level');
//   const [refreshKey, setRefreshKey] = useState(0); // Pour forcer le rechargement
  
//   const getColorByPercentage = (percentage) => {
//     if (percentage < 30) return '#EF4444'; // Rouge - critique
//     if (percentage < 60) return '#F59E0B'; // Orange - attention
//     if (percentage < 90) return '#10B981'; // Vert - ok
//     return '#3B82F6'; // Bleu - optimal
//   };

//   // Options pour les filtres
//   const typeOptions = [
//     { value: 'all', label: 'Tous les types' },
//     { value: InventoryItemType.INGREDIENT, label: 'Ingrédients' },
//     { value: InventoryItemType.PACKAGING, label: 'Emballages' },
//     { value: InventoryItemType.UTENSIL, label: 'Ustensiles' },
//     { value: InventoryItemType.OTHER, label: 'Autres' }
//   ];
  
//   const sortOptions = [
//     { value: 'level', label: 'Par niveau de stock' },
//     { value: 'category', label: 'Par catégorie' },
//     { value: 'name', label: 'Par nom' }
//   ];

//   // Préparer les données des items avec le niveau de stock
//   const getStockLevelData = () => {
//     // Filtrer les items par type si nécessaire
//     let filteredItems = inventoryItems;
//     if (filterType !== 'all') {
//       filteredItems = inventoryItems.filter(item => item.type === filterType);
//     }
    
//     // Calculer le niveau de stock pour chaque item
//     const stockData = filteredItems.map(item => {
//       const percentage = item.maxQuantity && item.maxQuantity > 0 
//         ? Math.round((item.quantity / item.maxQuantity) * 100)
//         : Math.round((item.quantity / 100) * 100);
//       return {
//         id: item.id,
//         name: item.name,
//         category: item.category,
//         current: item.quantity,
//         min: item.minQuantity,
//         max: item.maxQuantity, // Include maxQuantity
//         unit: item.unit,
//         percentage: Math.min(percentage, 100), // Cap at 100%
//         level: item.quantity - item.minQuantity
//       };
//     });
    
//     // Trier selon le critère sélectionné
//     const sortedData = [...stockData].sort((a, b) => {
//       if (sortBy === 'level') {
//         return a.percentage - b.percentage; // Trier par niveau croissant (voir d'abord les plus bas)
//       } else if (sortBy === 'category') {
//         return a.category.localeCompare(b.category);
//       } else {
//         return a.name.localeCompare(b.name);
//       }
//     });
    
//     // Limiter aux 10 premiers éléments
//     return sortedData.slice(0, 10);
//   };

//   const handleRefresh = () => {
//     setRefreshKey(prev => prev + 1);
//   };

//   const stockData = getStockLevelData();
//   const lowStockItems = stockData.filter(item => item.percentage < 60).length;

//   return (
//     <div className="bg-white w-full rounded-xl shadow-sm border border-gray-100 overflow-hidden" key={refreshKey}>
//       <div className="flex justify-between items-center p-4 border-b border-gray-100">
//         <div className="flex items-center">
//           <AlertCircle className="text-amber-500 mr-2" size={20} />
//           <h2 className="text-lg font-bold text-gray-800">Alerte de stocks</h2>
//           {lowStockItems > 0 && (
//             <span className="ml-3 py-1 px-2 text-xs font-medium bg-red-100 text-red-800 rounded-full">
//               {lowStockItems} produit{lowStockItems > 1 ? 's' : ''} en alerte
//             </span>
//           )}
//         </div>
//         <div className="flex items-center">
//           <button
//             onClick={handleRefresh}
//             className="p-2 mr-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200"
//             title="Rafraîchir"
//           >
//             <RefreshCw size={16} />
//           </button>
//         </div>
//       </div>
      
//       <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
//         <div className="flex flex-wrap gap-3">
//           <div className="w-64">
//             <label className="block text-xs text-gray-600 mb-1 font-medium">Type de produit</label>
//             <Select
//               options={typeOptions}
//               styles={selectStyles}
//               value={typeOptions.find(option => option.value === filterType)}
//               onChange={(option) => setFilterType(option.value)}
//               isSearchable={false}
//               components={{ DropdownIndicator: () => <ChevronDown size={16} className="mr-2 text-gray-500" /> }}
//             />
//           </div>
//           <div className="w-64">
//             <label className="block text-xs text-gray-600 mb-1 font-medium">Trier par</label>
//             <Select
//               options={sortOptions}
//               styles={selectStyles}
//               value={sortOptions.find(option => option.value === sortBy)}
//               onChange={(option) => setSortBy(option.value)}
//               isSearchable={false}
//               components={{ DropdownIndicator: () => <ChevronDown size={16} className="mr-2 text-gray-500" /> }}
//             />
//           </div>
//         </div>
//       </div>
      
//       {stockData.length > 0 ? (
//         <div className="p-4">
//           <div className="w-full h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart
//                 data={stockData}
//                 layout="vertical"
//                 margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
//               >
//                 <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.2} />
//                 <XAxis 
//                   type="number" 
//                   domain={[0, 100]} 
//                   tickFormatter={(value) => `${value}%`}
//                 />
//                 <YAxis 
//                   type="category" 
//                   dataKey="name" 
//                   tick={{ fontSize: 12 }}
//                 />
//                 <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(224, 231, 255, 0.2)' }} />
//                 <Bar dataKey="percentage" name="Niveau de stock" radius={[0, 4, 4, 0]}>
//                   {stockData.map((entry, index) => (
//                     <Cell key={`cell-${index}`} fill={getColorByPercentage(entry.percentage)} />
//                   ))}
//                 </Bar>
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
          
//           <div className="mt-6 flex flex-col gap-4">
//             <h3 className="text-sm font-medium text-gray-700">Détails des stocks</h3>
//             <div className="overflow-hidden border border-gray-200 rounded-lg">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock actuel</th>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seuil min</th>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock max</th>
//                     <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Niveau</th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {stockData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="px-4 py-2 whitespace-nowrap">
//                         <div className="text-sm font-medium text-gray-900">{item.name}</div>
//                       </td>
//                       <td className="px-4 py-2 whitespace-nowrap">
//                         <div className="text-sm text-gray-500">{item.category}</div>
//                       </td>
//                       <td className="px-4 py-2 whitespace-nowrap">
//                         <div className="text-sm text-gray-500">
//                           {item?.current?.toLocaleString('fr-FR')} {item.unit}
//                         </div>
//                       </td>
//                       <td className="px-4 py-2 whitespace-nowrap">
//                         <div className="text-sm text-gray-500">
//                           {item?.min?.toLocaleString('fr-FR')} {item.unit}
//                         </div>
//                       </td>
//                       <td className="px-4 py-2 whitespace-nowrap">
//                         <div className="text-sm text-gray-500">
//                           {item?.max?.toLocaleString('fr-FR') || 100} {item.unit}
//                         </div>
//                       </td>
//                       <td className="px-4 py-2 whitespace-nowrap w-48">
//                         <StockLevelIndicator percentage={item.percentage} />
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       ) : (
//         <div className="py-16 flex flex-col items-center justify-center text-gray-500">
//           <p>Aucun article à afficher avec les filtres actuels</p>
//         </div>
//       )}
      
//       <div className="p-4 bg-gray-50 border-t border-gray-100">
//       <div className="flex justify-center gap-8">
//   <div className="flex items-center">
//     <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
//     <span className="text-xs text-gray-600">Critique (&lt;30%)</span>
//   </div>
//   <div className="flex items-center">
//     <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
//     <span className="text-xs text-gray-600">Attention (&lt;60%)</span>
//   </div>
//   <div className="flex items-center">
//     <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
//     <span className="text-xs text-gray-600">Ok (&lt;90%)</span>
//   </div>
//   <div className="flex items-center">
//     <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
//     <span className="text-xs text-gray-600">Optimal (&ge;90%)</span>
//   </div>
// </div>

//       </div>
//     </div>
//   );
// };

// export default StockAlertDashboard;