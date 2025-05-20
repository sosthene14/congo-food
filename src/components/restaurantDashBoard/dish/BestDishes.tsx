// //@ts-nocheck

// import { useState, useMemo } from 'react';
// import { useDishStore } from '../../../store/dishStore';
// import { DishDetailModal } from './DishDetailsModal';
// import { Dish } from '../../../common/types';
// import { Utensils, TrendingUp, ChevronRight, Award, BarChart3 } from 'lucide-react';
// import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// // Composant de tooltip personnalisé pour le graphique en barres
// const CustomBarTooltip = ({ active, payload, label }) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-md">
//         <p className="font-medium">{payload[0].payload.name}</p>
//         <p className="text-sm text-gray-600">
//           Commandes: <span className="font-semibold">{payload[0].value}</span>
//         </p>
//       </div>
//     );
//   }
//   return null;
// };

// // Composant de tooltip personnalisé pour le graphique circulaire
// const CustomPieTooltip = ({ active, payload }) => {
//   if (active && payload && payload.length) {
//     const data = payload[0].payload;
//     const percentage = ((data.orderCount / data.totalOrders) * 100).toFixed(1);
    
//     return (
//       <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-md">
//         <p className="font-medium">{data.name}</p>
//         <p className="text-sm text-gray-600">
//           {data.orderCount} commandes ({percentage}%)
//         </p>
//       </div>
//     );
//   }
//   return null;
// };

// export default function BestDishes() {
//   const { dishes } = useDishStore();
//   const [isOpen, setIsOpen] = useState(false);
//   const [selectedDish, setSelectedDish] = useState<Dish|null>(null);
//   const [activeTab, setActiveTab] = useState('list'); // 'list', 'bar', 'pie'

//   // Calculer le nombre total de commandes (utilisé pour le graphique circulaire)
//   const totalOrders = useMemo(() => {
//     return dishes.reduce((sum, dish) => sum + dish.orderCount, 0);
//   }, [dishes]);

//   // Trier les plats par orderCount en ordre décroissant et limiter aux 10 premiers
//   const topDishes = useMemo(() => {
//     return [...dishes]
//       .sort((a, b) => b.orderCount - a.orderCount)
//       .slice(0, 8);
//   }, [dishes]);

//   // Préparer les données pour le graphique en barres
//   const barChartData = useMemo(() => {
//     return topDishes.map(dish => ({
//       name: dish.name,
//       commandes: dish.orderCount,
//       price: dish.price,
//       id: dish.id
//     }));
//   }, [topDishes]);

//   // Préparer les données pour le graphique circulaire
//   const pieChartData = useMemo(() => {
//     return topDishes.map(dish => ({
//       name: dish.name,
//       orderCount: dish.orderCount,
//       totalOrders,
//       price: dish.price,
//       id: dish.id
//     }));
//   }, [topDishes, totalOrders]);

//   // Couleurs pour le graphique circulaire
//   const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#2ECC71', '#E74C3C'];

//   // Fonction pour ouvrir le modal avec le plat sélectionné
//   const handleDishClick = (dish:Dish) => {
//     setSelectedDish(dish);
//     setIsOpen(true);
//   };

//   // Fonction pour trouver un plat par son id (utilisé pour les événements de clic sur le graphique)
//   const findDishById = (id:string) => {
//     return dishes.find(dish => dish.id === id);
//   };

//   return (
//     <div className="bg-white w-full rounded-xl shadow-md border border-gray-100 overflow-hidden">
//       {selectedDish && <DishDetailModal onClose={() => setIsOpen(false)} isOpen={isOpen} dish={selectedDish} />}
      
//       <div className="flex justify-between items-center p-4 border-b border-gray-100">
//         <div className="flex items-center">
//           <Award className="text-amber-500 mr-2" size={20} />
//           <h2 className="text-lg font-bold text-gray-800">Plats les plus commandés</h2>
//         </div>
        
//         <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
//           <button 
//             onClick={() => setActiveTab('list')}
//             className={`px-3 py-1 text-sm rounded-md flex items-center ${
//               activeTab === 'list' ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <Utensils size={16} className="mr-1" />
//             Liste
//           </button>
//           <button 
//             onClick={() => setActiveTab('bar')}
//             className={`px-3 py-1 text-sm rounded-md flex items-center ${
//               activeTab === 'bar' ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <BarChart3 size={16} className="mr-1" />
//             Barres
//           </button>
//           <button 
//             onClick={() => setActiveTab('pie')}
//             className={`px-3 py-1 text-sm rounded-md flex items-center ${
//               activeTab === 'pie' ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <TrendingUp size={16} className="mr-1" />
//             Camembert
//           </button>
//         </div>
//       </div>
      
//       {activeTab === 'list' && (
//         <div className="p-4">
//           <div className="flex justify-between mb-3 px-2 text-gray-500 text-sm font-medium">
//             <div>Plat</div>
//             <div>Commandes</div>
//           </div>
          
//           <div className="space-y-1">
//             {topDishes.map((dish, index) => (
//               <div
//                 key={dish.id}
//                 onClick={() => handleDishClick(dish)}
//                 className="flex hover:bg-slate-50 px-2 rounded-md hover:cursor-pointer items-center justify-between py-3 transition-colors duration-150"
//               >
//                 <div className="flex items-center">
//                   <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
//                     index < 3 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
//                   } mr-3 font-medium text-sm`}>
//                     {index + 1}
//                   </div>
//                   <img
//                     src={dish.imageUrl || '/api/placeholder/80/80'}
//                     alt={dish.name}
//                     className="w-12 h-12 rounded-lg object-cover mr-3"
//                   />
//                   <div>
//                     <h3 className="font-medium text-gray-800">{dish.name}</h3>
//                     <p className="text-red-600 text-sm">{dish.price.toLocaleString('fr-FR')} FCFA</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center">
//                   <span className="font-semibold text-gray-700 mr-1">{dish.orderCount}</span>
//                   <ChevronRight size={16} className="text-gray-400" />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
      
//       {activeTab === 'bar' && (
//         <div className="p-4">
//           <div className="w-full h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart
//                 data={barChartData}
//                 margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
//                 onClick={(data) => {
//                   if (data && data.activePayload && data.activePayload[0]) {
//                     const dish = findDishById(data.activePayload[0].payload.id);
//                     if (dish) handleDishClick(dish);
//                   }
//                 }}
//               >
//                 <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
//                 <XAxis
//                   dataKey="name"
//                   tick={{ fontSize: 12 }}
//                   tickLine={false}
//                   angle={-45}
//                   textAnchor="end"
//                   height={70}
//                 />
//                 <YAxis tickLine={false} axisLine={false} />
//                 <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
//                 <Bar
//                   dataKey="commandes"
//                   fill="#FF6384"
//                   radius={[4, 4, 0, 0]}
//                   cursor="pointer"
//                 />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//           <div className="mt-2 text-center text-sm text-gray-500">
//             Cliquez sur une barre pour voir les détails du plat
//           </div>
//         </div>
//       )}
      
//       {activeTab === 'pie' && (
//         <div className="p-4">
//           <div className="w-full h-64 flex justify-center">
//             <ResponsiveContainer width="100%" height="100%">
//               <PieChart>
//                 <Pie
//                   data={pieChartData}
//                   cx="50%"
//                   cy="50%"
//                   labelLine={false}
//                   outerRadius={80}
//                   innerRadius={40}
//                   dataKey="orderCount"
//                   nameKey="name"
//                   onClick={(data) => {
//                     const dish = findDishById(data.id);
//                     if (dish) handleDishClick(dish);
//                   }}
//                   cursor="pointer"
//                 >
//                   {pieChartData.map((_entry, index) => (
//                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                   ))}
//                 </Pie>
//                 <Tooltip content={<CustomPieTooltip />} />
//               </PieChart>
//             </ResponsiveContainer>
//           </div>
          
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
//             {pieChartData.map((entry, index) => (
//               <div key={entry.id} className="flex items-center text-sm">
//                 <div 
//                   className="w-3 h-3 rounded-full mr-2" 
//                   style={{ backgroundColor: COLORS[index % COLORS.length] }} 
//                 />
//                 <span className="truncate">{entry.name}</span>
//               </div>
//             ))}
//           </div>
          
//           <div className="mt-2 text-center text-sm text-gray-500">
//             Cliquez sur un segment pour voir les détails du plat
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }