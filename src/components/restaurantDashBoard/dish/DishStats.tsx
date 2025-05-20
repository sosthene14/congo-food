import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart as PieChartIcon, BarChart2 } from "lucide-react";
import { Dish } from "../../../types/dish";
import { Category } from "../../../types/categories";

interface DishStatsProps {
  dishes: Dish[];
  categories: Category[];
}

const COLORS = [
  "#FF6384",
  "#36A2EB",
  "#FFCE56",
  "#4BC0C0",
  "#9966FF",
  "#FF9F40",
  "#8AC926",
  "#1982C4",
  "#6A4C93",
  "#FF595E",
];


const CustomTooltip = ({ active, payload, label }: any) => {


  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
        <p className="font-medium text-gray-800">{`${label || 'plats'}`}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {`${entry.name}: ${entry.value} ${entry.unit || ""}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DishStats = ({ dishes, categories }: DishStatsProps) => {
  const [activeChart, setActiveChart] = useState<"category" | "topSelling" | "stock" | "revenue">("category");

  // Data preparation
  const categoryData = useMemo(() => {
    return categories
      .map((category) => {
        const categoryDishes = dishes.filter((dish) => dish.categoryId === category.id);
        return {
          name: category.name,
          dishCount: categoryDishes.length,
          unit: "plats",
        };
      })
      .filter((category) => category.dishCount > 0); // Filtrer les catégories avec 0 plat
  }, [dishes, categories]);

  const topSellingDishes = useMemo(() => {
    return [...dishes]
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 5)
      .map((dish) => ({
        name: dish.name,
        value: dish.orderCount,
        unit: "commandes",
      }));
  }, [dishes]);


  const revenueData = useMemo(() => {
    return categoryData
      .map((category) => ({
        name: category?.name,
        value: category?.totalRevenue,
        unit: "XOF",
      }))
      .sort((a, b) => b.value - a.value);
  }, [categoryData]);

  if (dishes.length === 0) {
    return (
      <div className="bg-white p-8 rounded-lg shadow text-center">
        <p className="text-gray-600">Aucun plat disponible pour générer des graphiques.</p>
      </div>
    );
  }

  return (
    <motion.div
      className="bg-white rounded-lg shadow overflow-hidden"
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Chart Navigation */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveChart("category")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "category"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <BarChart2 size={18} />
          <span>Catégories</span>
        </button>
        <button
          onClick={() => setActiveChart("topSelling")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "topSelling"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <PieChartIcon size={18} />
          <span>Top Ventes</span>
        </button>
        {/* <button
          onClick={() => setActiveChart("stock")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "stock"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Layers size={18} />
          <span>Stock</span>
        </button> */}
      </div>

      {/* Chart Container */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeChart}
            className="h-80"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeChart === "category" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">Plats par catégorie</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart
                    data={categoryData}
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="dishCount" name="Nombre de plats" fill={COLORS[0]} barSize={30} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}

            {activeChart === "topSelling" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">Plats les plus vendus</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie
                      data={topSellingDishes}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {topSellingDishes.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      formatter={(value) => <span style={{ fontSize: "0.8rem" }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </>
            )}

            {/* {activeChart === "stock" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">État des stocks</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie
                      data={stockStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {stockStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </>
            )} */}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Chart Insights */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <h4 className="font-medium text-gray-700 mb-2">Insights</h4>
        <ul className="space-y-1 text-sm text-gray-600">
          {activeChart === "category" && (
            <>
              <li>• {categoryData.length} catégories de plats</li>
              <li>
                • Catégorie avec le plus de plats :{" "}
                {[...categoryData].sort((a, b) => b.dishCount - a.dishCount)[0]?.name}
              </li>
              <li>
                • Nombre moyen de plats par catégorie :{" "}
                {(dishes.length / categoryData.length).toFixed(1)}
              </li>
            </>
          )}
          {activeChart === "topSelling" && (
            <>
              <li>• {topSellingDishes.length} plats les plus vendus affichés</li>
              <li>
                • Plat le plus vendu : {topSellingDishes[0]?.name} ({topSellingDishes[0]?.value}{" "}
                commandes)
              </li>
              <li>
                • Total des commandes : {dishes.reduce((sum, dish) => sum + dish.orderCount, 0)}
              </li>
            </>
          )}
          {/* {activeChart === "stock" && (
            <>
              <li>
                • {Math.round((stockStatusData.find((s) => s.name === "Stock élevé")?.value || 0) /
                    dishes.length *
                    100)}
                % des plats ont un stock élevé
              </li>
              {(stockStatusData.find((s) => s.name === "Stock faible")?.value || 0) > 0 && (
                <li>• Action requise : réapprovisionner les plats en stock faible</li>
              )}
            </>
          )} */}
          {activeChart === "revenue" && (
            <>
              <li>
                • Revenu total :{" "}
                {dishes
                  .reduce((sum, dish) => sum + dish.price * dish.orderCount, 0)
                  .toFixed(2)}{" "}
                XOF
              </li>
              <li>
                • Catégorie la plus rentable : {[...revenueData].sort((a, b) => b.value - a.value)[0]?.name}
              </li>
            </>
          )}
        </ul>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
        <motion.div
          className="bg-red-50 p-4 rounded-lg shadow text-center"
          whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
          transition={{ duration: 0.2 }}
        >
          <h5 className="text-md font-medium text-red-800">Total des plats</h5>
          <p className="text-2xl font-bold text-red-600">{dishes.length}</p>
        </motion.div>
        <motion.div
          className="bg-orange-50 p-4 rounded-lg shadow text-center"
          whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
          transition={{ duration: 0.2 }}
        >
          <h5 className="text-md font-medium text-orange-800">Catégories</h5>
          <p className="text-2xl font-bold text-orange-600">{categories.length}</p>
        </motion.div>
        <motion.div
          className="bg-blue-50 p-4 rounded-lg shadow text-center"
          whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
          transition={{ duration: 0.2 }}
        >
          <h5 className="text-md font-medium text-blue-800">Prix moyen</h5>
          <p className="text-2xl font-bold text-blue-600">
            {(dishes.reduce((sum, dish) => sum + dish.price, 0) / dishes.length).toFixed(2)} XOF
          </p>
        </motion.div>
        <motion.div
          className="bg-green-50 p-4 rounded-lg shadow text-center"
          whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
          transition={{ duration: 0.2 }}
        >
          <h5 className="text-md font-medium text-green-800">Commandes totales</h5>
          <p className="text-2xl font-bold text-green-600">
            {dishes.reduce((sum, dish) => sum + dish.orderCount, 0)}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};