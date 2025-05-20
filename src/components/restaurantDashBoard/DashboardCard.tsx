import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import type { MouseEventHandler } from "react";

interface DashboardCardProps {
  title: string | undefined;
  value: string | undefined;
  subtext: string;
  color: string;
  icon: LucideIcon;
  trend:string;
  id?:string | undefined;
  onClick: (() => void) | null;
}

export const DashboardCard = ({ title, value, subtext, trend, color, icon: Icon,onClick }:DashboardCardProps) => {
  return (
    <motion.div
    onClick={onClick as MouseEventHandler<HTMLDivElement>}
      className="bg-white cursor-pointer rounded-lg shadow-sm p-6"
      whileHover={{ scale: 1.02, boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center">
          <Icon size={20} className="text-orange-600" />
        </div>
      </div>
      <div className="flex items-baseline">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <div className="ml-2.5 flex items-center">
          {trend === "up" && <ArrowUp size={16} className="text-green-600" />}
          {trend === "down" && <ArrowDown size={16} className="text-orange-600" />}
          <span className={`text-xs ml-1 ${color}`}>{subtext}</span>
        </div>
      </div>
    </motion.div>
  );
};