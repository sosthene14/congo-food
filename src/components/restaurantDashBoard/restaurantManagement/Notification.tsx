import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertTriangle, X } from "lucide-react";
import { NotificationType } from "./DashRestautManagement";

interface NotificationProps {
  notification: NotificationType | null;
  setNotification: (notification: NotificationType | null) => void;
}

export default function Notification({ notification, setNotification }: NotificationProps) {
  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`mb-6 p-4 rounded-lg flex items-center ${notification.type === "success" ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}
        >
          {notification.type === "success" ? (
            <Check className="h-5 w-5 text-green-400 mr-2" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
          )}
          <p className={`text-sm font-medium ${notification.type === "success" ? "text-green-800" : "text-red-800"}`}>
            {notification.message}
          </p>
          <button
            onClick={() => setNotification(null)}
            className="ml-auto text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}