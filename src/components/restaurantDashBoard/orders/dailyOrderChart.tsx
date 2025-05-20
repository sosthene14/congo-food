// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from 'recharts';
// import { useOrderStore } from '../../../store/orderStore';
// import { format, subDays, startOfDay } from 'date-fns';
// import { fr } from 'date-fns/locale';
// import { firebaseTimestampToDate } from '../../../common/utils';
// import { Order } from '../../../common/types';
// import { useState } from 'react';
// import Select from 'react-select';

// interface SalesData {
//   day: string;
//   sales: number;
// }

// const generateSalesData = (orders: Order[], daysRange: number): SalesData[] => {
//   const today = startOfDay(new Date());
//   const days = Array.from({ length: daysRange }, (_, index) => subDays(today, daysRange - 1 - index));

//   const salesByDay = orders.reduce((acc, order) => {
//     const createdAt = firebaseTimestampToDate(order.createdAt);
//     if (!createdAt) return acc;
//     const orderDate = startOfDay(createdAt);
//     if (orderDate < subDays(today, daysRange)) return acc;
//     const dayKey = format(orderDate, 'yyyy-MM-dd');
//     acc[dayKey] = (acc[dayKey] || 0) + order.total;
//     return acc;
//   }, {} as Record<string, number>);

//   return days.map((day) => {
//     const dayKey = format(day, 'yyyy-MM-dd');
//     return {
//       day: format(day, 'dd MMM', { locale: fr }),
//       sales: salesByDay[dayKey] || 0,
//     };
//   });
// };

// const getYAxisConfig = (data: SalesData[]) => {
//   const maxSales = Math.max(...data.map((d) => d.sales), 1000);
//   const roundedMax = Math.ceil(maxSales / 5000) * 5000;
//   const tickCount = 5;
//   const tickInterval = roundedMax / (tickCount - 1);
//   const ticks = Array.from({ length: tickCount }, (_, i) => i * tickInterval);
//   return { domain: [0, roundedMax], ticks };
// };

// const rangeOptions = [
//   { value: 7, label: 'Derniers 7 jours' },
//   { value: 30, label: 'Derniers 30 jours' },
//   { value: 90, label: 'Derniers 90 jours' },
// ];

// export const DailySalesChart = () => {
//   const { orders } = useOrderStore();
//   const [dateRange, setDateRange] = useState<number>(30);

//   const data = generateSalesData(orders || [], dateRange);
//   const { domain, ticks } = getYAxisConfig(data);

//   const customStyles = {
//     control: (provided: any) => ({
//       ...provided,
//       borderColor: '#e5e5e5',
//       boxShadow: 'none',
//       '&:hover': {
//         borderColor: '#ff7f50',
//       },
//     }),
//     option: (provided: any, state: any) => ({
//       ...provided,
//       backgroundColor: state.isSelected ? '#ff7f50' : 'white',
//       color: state.isSelected ? 'white' : '#333',
//       '&:hover': {
//         backgroundColor: '#fff7f0',
//         color: '#333',
//       },
//     }),
//     singleValue: (provided: any) => ({
//       ...provided,
//       color: '#333',
//     }),
//   };

//   return (
//     <div className="p-4 w-full  bg-white rounded-lg shadow-md">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-xl font-bold mb-4">
//           Ventes quotidienne
//         </h2>
//         <div className="w-48">
//           <Select
//             options={rangeOptions}
//             value={rangeOptions.find((option) => option.value === dateRange)}
//             onChange={(selected) => setDateRange(selected?.value || 30)}
//             styles={customStyles}
//             isSearchable={false}
//             placeholder="Sélectionner une période"
//           />
//         </div>
//       </div>

//       <div className="w-full h-[300px]">
//         <ResponsiveContainer width="100%" height="100%">
//           <AreaChart
//             data={data}
//             margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
//           >
//             <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
//             <XAxis dataKey="day" stroke="#888888" />
//             <YAxis
//               domain={domain}
//               ticks={ticks}
//               stroke="#888888"
//               tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
//             />
//             <Tooltip
//               formatter={(value: number) => [`${value.toFixed(2)} XOF`, 'Ventes']}
//               labelFormatter={(label) => `Jour: ${label}`}
//             />
//             <Area
//               type="monotone"
//               dataKey="sales"
//               stroke="#ff7f50"
//               fillOpacity={0.3}
//               fill="#ff7f50"
//             />
//           </AreaChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };