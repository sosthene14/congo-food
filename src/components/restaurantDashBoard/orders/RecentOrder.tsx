import { User } from "lucide-react";
import { motion } from "framer-motion";

interface RecentOrderProps {
  index: number;
}

export const RecentOrder = ({ index }: RecentOrderProps) => {
  const statuses = [
    { label: "Livrée", bg: "bg-green-100", text: "text-green-800" },
    { label: "En préparation", bg: "bg-yellow-100", text: "text-yellow-800" },
    { label: "En attente", bg: "bg-blue-100", text: "text-blue-800" },
  ];
  const status = statuses[index % 3];

  return (
    <motion.div
      className="px-6 py-4 hover:bg-gray-50 transition-colors"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <User size={16} className="text-red-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-900">
              Employé #{Math.floor(Math.random() * 100 + 1)}
            </p>
            <p className="text-xs text-gray-500">
              Il y a {Math.floor(Math.random() * 60 + 1)} minutes
            </p>
          </div>
        </div>
        <motion.span
          className={`px-3 py-1 text-xs rounded-full ${status?.bg} ${status?.text}`}
          whileHover={{ scale: 1.1 }}
        >
          {status?.label}
        </motion.span>
      </div>
    </motion.div>
  );
};