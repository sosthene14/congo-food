//@ts-nocheck
import { useState } from "react";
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
  LineChart,
  Line,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Clock, BarChart2 } from "lucide-react";

// Exemple de structures de données (à remplacer par vos données réelles)
interface TimelineData {
  date: string;
  commandes: number;
  montant: number;
}

interface StatusChartData {
  name: string;
  value: number;
  color: string;
}

interface DishPopularity {
  name: string;
  quantité: number;
  color: string;
}

// Données fictives pour l'exemple
const timelineData: TimelineData[] = [
  { date: "2025-04-10", commandes: 50, montant: 1250 },
  { date: "2025-04-11", commandes: 60, montant: 1500 },
  { date: "2025-04-12", commandes: 45, montant: 1125 },
  { date: "2025-04-13", commandes: 70, montant: 1750 },
  { date: "2025-04-14", commandes: 55, montant: 1375 },
  { date: "2025-04-15", commandes: 80, montant: 2000 },
  { date: "2025-04-16", commandes: 65, montant: 1625 },
];

const statusChartData: StatusChartData[] = [
  { name: "En attente", value: 30, color: "#FFCE56" },
  { name: "En cours", value: 50, color: "#36A2EB" },
  { name: "Terminé", value: 100, color: "#4BC0C0" },
  { name: "Annulé", value: 10, color: "#FF6384" },
];

const dishPopularity: DishPopularity[] = [
  { name: "Pizza Margherita", quantité: 120, color: "#FF6384" },
  { name: "Burger Classique", quantité: 100, color: "#36A2EB" },
  { name: "Salade César", quantité: 80, color: "#FFCE56" },
  { name: "Pâtes Carbonara", quantité: 60, color: "#4BC0C0" },
  { name: "Tiramisu", quantité: 40, color: "#9966FF" },
];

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

const STATUS_COLORS = {
  pending: "#FFCE56",
  inProgress: "#36A2EB",
  completed: "#4BC0C0",
  cancelled: "#FF6384",
};

// Réutilisation du CustomTooltip du premier composant
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
        <p className="font-medium text-gray-800">{`${label}`}</p>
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

interface AnalyticsProps {
  timelineData: TimelineData[];
  statusChartData: StatusChartData[];
  dishPopularity: DishPopularity[];
}

export const AnalyticsOrder = ({ timelineData, statusChartData, dishPopularity }: AnalyticsProps) => {
  const [activeChart, setActiveChart] = useState<"timeline" | "status" | "popularity">("timeline");

  if (!timelineData.length && !statusChartData.length && !dishPopularity.length) {
    return (
      <div className="bg-white p-8 rounded-lg shadow text-center">
        <p className="text-gray-600">Aucune donnée disponible pour générer des graphiques.</p>
      </div>
    );
  }

  // Préparation des données pour le tooltip
  const formattedTimelineData = timelineData.map((item) => ({
    ...item,
    commandes: { value: item.commandes, unit: "commandes" },
    montant: { value: item.montant, unit: "XOF" },
  }));

  const formattedStatusChartData = statusChartData.map((item) => ({
    ...item,
    unit: "commandes",
  }));

  const formattedDishPopularity = dishPopularity.map((item) => ({
    ...item,
    unit: "commandes",
  }));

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
          onClick={() => setActiveChart("timeline")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "timeline"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <TrendingUp size={18} />
          <span>Évolution</span>
        </button>
        <button
          onClick={() => setActiveChart("status")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "status"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Clock size={18} />
          <span>Statut</span>
        </button>
        <button
          onClick={() => setActiveChart("popularity")}
          className={`flex-1 py-3 px-4 font-medium flex items-center justify-center space-x-2 ${
            activeChart === "popularity"
              ? "text-red-600 border-b-2 border-red-600"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <BarChart2 size={18} />
          <span>Popularité</span>
        </button>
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
            {activeChart === "timeline" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">
                  Évolution des commandes (7 derniers jours)
                </h3>
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart
                    data={formattedTimelineData}
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="left" stroke="#888" />
                    <YAxis yAxisId="right" orientation="right" stroke="#888" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      formatter={(value) => <span style={{ fontSize: "0.8rem" }}>{value}</span>}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="commandes.value"
                      name="Commandes"
                      stroke="#e53e3e"
                      activeDot={{ r: 8 }}
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="montant.value"
                      name="Montant (XOF)"
                      stroke="#3182ce"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </>
            )}

            {activeChart === "status" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">Statut des commandes</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie
                      data={formattedStatusChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {formattedStatusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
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

            {activeChart === "popularity" && (
              <>
                <h3 className="text-center font-medium text-gray-700 mb-4">Plats les plus populaires</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart
                    data={formattedDishPopularity}
                    margin={{ top: 5, right: 20, left: 10, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10 }}
                      interval={0}
                      angle={-45}
                      textAnchor="end"
                    />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      formatter={(value) => <span style={{ fontSize: "0.8rem" }}>{value}</span>}
                    />
                    <Bar
                      dataKey="quantité"
                      name="Quantité (commandes)"
                      barSize={30}
                      radius={[4, 4, 0, 0]}
                    >
                      {formattedDishPopularity.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Chart Insights */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <h4 className="font-medium text-gray-700 mb-2">Insights</h4>
        <ul className="space-y-1 text-sm text-gray-600">
          {activeChart === "timeline" && (
            <>
              <li>
                • Total des commandes sur 7 jours :{" "}
                {timelineData.reduce((sum, item) => sum + item.commandes, 0)}
              </li>
              <li>
                • Montant total sur 7 jours :{" "}
                {timelineData.reduce((sum, item) => sum + item.montant, 0).toFixed(2)} XOF
              </li>
              <li>
                • Jour le plus actif :{" "}
                {timelineData.sort((a, b) => b.commandes - a.commandes)[0]?.date}
              </li>
            </>
          )}
          {activeChart === "status" && (
            <>
              <li>
                • {Math.round(
                    (statusChartData.find((s) => s.name === "Terminé")?.value || 0) /
                      statusChartData.reduce((sum, item) => sum + item.value, 0) *
                      100
                  )}
                % des commandes sont terminées
              </li>
              {(statusChartData.find((s) => s.name === "En attente")?.value || 0) > 0 && (
                <li>• Action requise : traiter les commandes en attente</li>
              )}
            </>
          )}
          {activeChart === "popularity" && (
            <>
              <li>• {dishPopularity.length} plats affichés</li>
              <li>
                • Plat le plus populaire : {dishPopularity[0]?.name} ({dishPopularity[0]?.quantité}{" "}
                commandes)
              </li>
              <li>
                • Total des commandes :{" "}
                {dishPopularity.reduce((sum, item) => sum + item.quantité, 0)}
              </li>
            </>
          )}
        </ul>
      </div>
    </motion.div>
  );
};