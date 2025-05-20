// //@ts-nocheck
// import { PieChart, Pie, Cell, Legend, Tooltip } from 'recharts';
// import { getMostViewedMenus } from '../../../common/utils';
// import { useMenuStore } from '../../../store/useMenuStore';
// import { useDishStore } from '../../../store/dishStore';


// const MenuRecapDash = () => {
//   const { menus } = useMenuStore();
//   const { dishes } = useDishStore();

//   const mostViewedMenus = getMostViewedMenus(dishes, menus, 5);
//   const data = mostViewedMenus?.map(({ menu, viewCount }) => ({
//     name: menu.name,
//     value: viewCount, // Utiliser viewCount au lieu d'une valeur fixe
//   }));
//   const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'];
//   const totalViews = mostViewedMenus?.reduce((sum, { viewCount }) => sum + viewCount, 0) || 0;

//   if (!mostViewedMenus || mostViewedMenus.length === 0) {
//     return (
//       <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
//         <h2 className="text-lg font-bold mb-4">Menus les plus consultés</h2>
//         <p>Aucune donnée disponible</p>
//       </div>
//     );
//   }

//   // Format personnalisé pour le tooltip
//   const CustomTooltip = ({ active, payload }) => {
//     if (active && payload && payload.length) {
//       return (
//         <div className="bg-white p-2 border border-gray-200 rounded shadow-sm">
//           <p className="font-medium text-gray-800">{payload[0].name}</p>
//           <p className="text-gray-600">{payload[0].value} vues</p>
//         </div>
//       );
//     }
//     return null;
//   };

//   return (
//     <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
//       <h2 className="text-lg font-bold mb-4">Menus les plus consultés</h2>
//       <div className="relative">
//         <PieChart width={300} height={300}>
//           <Pie
//             data={data}
//             cx="50%"
//             cy="50%"
//             innerRadius={80}
//             outerRadius={100}
//             paddingAngle={5}
//             dataKey="value"
//           >
//             {data.map((_entry, index) => (
//               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//             ))}
//           </Pie>
//           <Tooltip content={<CustomTooltip />} />
//           <Legend
//             layout="horizontal"
//             align="center"
//             verticalAlign="bottom"
//             iconType="circle"
//             formatter={(value) => (
//               <span className="text-sm text-gray-700">{value}</span>
//             )}
//           />
//         </PieChart>
//         <div className="absolute top-1/2 -mt-5 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
//           <span className="text-2xl font-bold text-gray-800">{totalViews} vues</span>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MenuRecapDash;