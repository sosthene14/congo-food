// import { useState } from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   AreaChart,
//   Area,
//   Sector,
// } from "recharts";
// import { motion, AnimatePresence } from "framer-motion";
// import { PieChart as PieChartIcon, BarChart2, LineChart as LineChartIcon, Layers } from "lucide-react";
// import { InventoryItem } from "../../../common/inventory";

// interface IngredientChartsProps {
//   ingredients: InventoryItem[];
//   alertThreshold: number;
// }

// const COLORS = [
//   "#FF6384",
//   "#36A2EB",
//   "#FFCE56",
//   "#4BC0C0",
//   "#9966FF",
//   "#FF9F40",
//   "#8AC926",
//   "#1982C4",
//   "#6A4C93",
//   "#FF595E",
// ];

// const STATUS_COLORS = {
//   normal: "#4BC0C0",
//   low: "#FFCE56",
//   empty: "#FF6384",
// };

// // A reusable tooltip component for charts
// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
//         <p className="font-medium text-gray-800">{`${label}`}</p>
//         {payload.map((entry: any, index: number) => (
//           <p key={index} style={{ color: entry.color }} className="text-sm">
//             {`${entry.name}: ${entry.value} ${entry.unit || ""}`}
//           </p>
//         ))}
//       </div>
//     );
//   }
//   return null;
// };

// // Custom active shape for pie chart
// const renderActiveShape = (props: any) => {
//   const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;

//   return (
//     <g>
//       <Sector
//         cx={cx}
//         cy={cy}
//         innerRadius={innerRadius}
//         outerRadius={outerRadius + 10}
//         startAngle={startAngle}
//         endAngle={endAngle}
//         fill={fill}
//       />
//       <text x={cx} y={cy - 10} dy={8} textAnchor="middle" fill="#333" className="text-sm">
//         {payload.name}
//       </text>
//       <text x={cx} y={cy + 10} dy={8} textAnchor="middle" fill="#666" className="text-xs">
//         {`${value} (${(percent * 100).toFixed(1)}%)`}
//       </text>
//     </g>
//   );
// };

// export const IngredientCharts = ({ ingredients, alertThreshold }: IngredientChartsProps) => {
//   const [activeChart, setActiveChart] = useState<"stock" | "type" | "value" | "status">("stock");
//   const [activePieIndex, setActivePieIndex] = useState(0);

//   // Filtrer les éléments actifs
//   const activeIngredients = ingredients.filter((ing) => ing.isActive);

//   if (activeIngredients.length === 0) {
//     return (
//       <div className="bg-white p-8 rounded-lg shadow text-center">
//         <p className="text-gray-600">Aucun élément actif en stock pour générer des graphiques.</p>
//       </div>
//     );
//   }

//   // Data preparation
//   const stockData = activeIngredients
//     .sort((a, b) => b.quantity - a.quantity)
//     .map((ing) => ({
//       name: ing.name,
//       stock: ing.quantity,
//       unit: ing.unit,
//       fill:
//         ing.quantity <= (ing.minQuantity || alertThreshold)
//           ? ing.quantity === 0
//             ? STATUS_COLORS.empty
//             : STATUS_COLORS.low
//           : STATUS_COLORS.normal,
//     }));

//   // Group by type for pie chart
//   const typeData = activeIngredients.reduce((acc: any[], ing) => {
//     const type = ing.type;
//     const existingType = acc.find((item) => item.name === type);
//     if (existingType) {
//       existingType.value += ing.quantity;
//     } else {
//       acc.push({ name: type, value: ing.quantity });
//     }
//     return acc;
//   }, []);

//   // Stock value data (only for items with costPerUnit)
//   const valueData = activeIngredients
//     .filter((ing) => ing.costPerUnit !== undefined)
//     .map((ing) => ({
//       name: ing.name,
//       value: ing.costPerUnit ? ing.costPerUnit * ing.quantity : 0,
//     }))
//     .sort((a, b) => b.value - a.value)
//     .slice(0, 10); // Top 10 most valuable items

//   // Status distribution
//   const statusData = [
//     {
//       name: "Stock normal",
//       value: activeIngredients.filter((ing) => ing.quantity > (ing.minQuantity || alertThreshold)).length,
//       fill: STATUS_COLORS.normal,
//     },
//     {
//       name: "Stock faible",
//       value: activeIngredients.filter(
//         (ing) => ing.quantity > 0 && ing.quantity <= (ing.minQuantity || alertThreshold)
//       ).length,
//       fill: STATUS_COLORS.low,
//     },
//     {
//       name: "Épuisé",
//       value: activeIngredients.filter((ing) => ing.quantity === 0).length,
//       fill: STATUS_COLORS.empty,
//     },
//   ].filter((item) => item.value > 0);

//   return (
//     <motion.div
//       className="bg-white rounded-lg shadow overflow-hidden"
//       initial={{ scale: 0.95 }}
//       animate={{ scale: 1 }}
//       transition={{ duration: 0.3 }}
//     >
//       {/* Chart Navigation */}
//       <div className="flex border-b border-gray-200">
//         <button
//           onClick={() => setActiveChart("stock")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "stock"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <BarChart2 size={18} />
//           <span>Stock</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("type")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "type"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <PieChartIcon size={18} />
//           <span>Types</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("value")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "value"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <LineChartIcon size={18} />
//           <span>Valeur</span>
//         </button>
//         <button
//           onClick={() => setActiveChart("status")}
//           className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
//             activeChart === "status"
//               ? "text-red-600 border-b-2 border-red-600"
//               : "text-gray-600 hover:bg-gray-50"
//           }`}
//         >
//           <Layers size={18} />
//           <span>Statut</span>
//         </button>
//       </div>

//       {/* Chart Container */}
//       <div className="p-4">
//         <AnimatePresence mode="wait">
//           <motion.div
//             key={activeChart}
//             className="h-80"
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             transition={{ duration: 0.3 }}
//           >
//             {activeChart === "stock" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Niveau de stock par élément</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <BarChart
//                     data={stockData.slice(0, 15)} // Limit to top 15 for readability
//                     margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
//                     <XAxis
//                       dataKey="name"
//                       tick={{ fontSize: 10 }}
//                       interval={0}
//                       angle={-45}
//                       textAnchor="end"
//                     />
//                     <YAxis />
//                     <Tooltip content={<CustomTooltip />} />
//                     <Bar dataKey="stock" name="Quantité" barSize={30} radius={[4, 4, 0, 0]}>
//                       {stockData.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.fill} />
//                       ))}
//                     </Bar>
//                   </BarChart>
//                 </ResponsiveContainer>
//               </>
//             )}

//             {activeChart === "type" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">Distribution par type</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <PieChart>
//                     <Pie
//                       data={typeData}
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={60}
//                       outerRadius={80}
//                       dataKey="value"
//                       nameKey="name"
//                       activeIndex={activePieIndex}
//                       activeShape={renderActiveShape}
//                       onMouseEnter={(_, index) => setActivePieIndex(index)}
//                     >
//                       {typeData.map((_entry, index) => (
//                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                       ))}
//                     </Pie>
//                     <Tooltip />
//                     <Legend
//                       layout="horizontal"
//                       verticalAlign="bottom"
//                       align="center"
//                       formatter={(value) => <span style={{ fontSize: "0.8rem" }}>{value}</span>}
//                     />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </>
//             )}

//             {activeChart === "value" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">
//                   Valeur des éléments en stock (XOF)
//                 </h3>
//                 {valueData.length > 0 ? (
//                   <ResponsiveContainer width="100%" height="90%">
//                     <AreaChart
//                       data={valueData}
//                       margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
//                     >
//                       <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
//                       <XAxis
//                         dataKey="name"
//                         tick={{ fontSize: 10 }}
//                         interval={0}
//                         angle={-45}
//                         textAnchor="end"
//                       />
//                       <YAxis />
//                       <Tooltip formatter={(value) => [`${Number(value).toFixed(2)} XOF`, "Valeur"]} />
//                       <Area
//                         type="monotone"
//                         dataKey="value"
//                         name="Valeur (XOF)"
//                         stroke="#FF6384"
//                         fill="#FF6384"
//                         fillOpacity={0.3}
//                       />
//                     </AreaChart>
//                   </ResponsiveContainer>
//                 ) : (
//                   <div className="h-full flex items-center justify-center text-gray-500">
//                     Aucun coût spécifié pour les éléments
//                   </div>
//                 )}
//               </>
//             )}

//             {activeChart === "status" && (
//               <>
//                 <h3 className="text-center font-medium text-gray-700 mb-4">État des stocks</h3>
//                 <ResponsiveContainer width="100%" height="90%">
//                   <PieChart>
//                     <Pie
//                       data={statusData}
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={60}
//                       outerRadius={80}
//                       dataKey="value"
//                       nameKey="name"
//                       label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
//                       labelLine={false}
//                     >
//                       {statusData.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.fill} />
//                       ))}
//                     </Pie>
//                     <Tooltip />
//                     <Legend />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </>
//             )}
//           </motion.div>
//         </AnimatePresence>
//       </div>

//       {/* Chart insights */}
//       <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
//         <h4 className="font-medium text-gray-700 mb-2">Insights</h4>
//         <ul className="space-y-1 text-sm text-gray-600">
//           {activeChart === "stock" && (
//             <>
//               <li>• {activeIngredients.filter((ing) => ing.quantity === 0).length} éléments épuisés</li>
//               <li>
//                 •{" "}
//                 {activeIngredients.filter(
//                   (ing) => ing.quantity > 0 && ing.quantity <= (ing.minQuantity || alertThreshold)
//                 ).length}{" "}
//                 éléments en stock faible
//               </li>
//               <li>
//                 • Quantité moyenne:{" "}
//                 {(activeIngredients.reduce((acc, ing) => acc + ing.quantity, 0) / activeIngredients.length).toFixed(
//                   1
//                 )}{" "}
//                 unités
//               </li>
//             </>
//           )}
//           {activeChart === "type" && (
//             <>
//               <li>• {typeData.length} types d'éléments</li>
//               <li>
//                 • Type le plus représenté: {[...typeData].sort((a, b) => b.value - a.value)[0]?.name}
//               </li>
//             </>
//           )}
//           {activeChart === "value" && (
//             valueData.length > 0 ? (
//               <>
//                 <li>
//                   • Valeur totale:{" "}
//                   {activeIngredients
//                     .filter((ing) => ing.costPerUnit !== undefined)
//                     .reduce((acc, ing) => acc + (ing.costPerUnit || 0) * ing.quantity, 0)
//                     .toFixed(2)}{" "}
//                   XOF
//                 </li>
//                 <li>
//                   • Élément le plus coûteux: {[...valueData].sort((a, b) => b.value - a.value)[0]?.name}
//                 </li>
//               </>
//             ) : (
//               <li>• Ajoutez des coûts pour voir les données de valeur</li>
//             )
//           )}
//           {activeChart === "status" && (
//             <>
//               <li>
//                 •{" "}
//                 {Math.round(
//                   (statusData.find((s) => s.name === "Stock normal")?.value || 0) /
//                     activeIngredients.length *
//                     100
//                 )}
//                 % des éléments ont un stock normal
//               </li>
//               {(statusData.find((s) => s.name === "Épuisé")?.value || 0) > 0 && (
//                 <li>• Action requise: réapprovisionner les éléments épuisés</li>
//               )}
//             </>
//           )}
//         </ul>
//       </div>
//     </motion.div>
//   );
// };