import { motion } from "framer-motion";
import { AlertTriangle, PlusCircle, UtensilsCrossed, Search } from "lucide-react";

const NoResultsFound = ({ onAddNew }:{onAddNew : ()=>void}) => {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      className="w-full py-16 flex flex-col items-center justify-center text-center px-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div 
        className="relative mb-6"
        variants={itemVariants}
      >
        <div className="relative">
          <UtensilsCrossed size={64} className="text-gray-300" />
          <div className="absolute -top-3 -right-3">
            <Search size={28} className="text-gray-400" />
          </div>
        </div>
      </motion.div>
      
      <motion.h3 
        className="text-xl font-semibold text-gray-700 mb-3"
        variants={itemVariants}
      >
        Aucun plat trouvé
      </motion.h3>
      
      <motion.p 
        className="text-gray-500 max-w-md mb-8"
        variants={itemVariants}
      >
        Nous n'avons pas trouvé de plats correspondants à vos critères de recherche. Essayez de modifier vos filtres ou d'ajouter un nouveau plat.
      </motion.p>
      
      <motion.div variants={itemVariants}>
        <motion.button
          className="flex items-center px-5 py-3 bg-red-50 text-red-600 rounded-lg font-medium transition-all hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAddNew}
        >
          <PlusCircle size={20} className="mr-2" />
          Ajouter un nouveau plat
        </motion.button>
      </motion.div>
      
      <motion.div 
        className="mt-8 flex items-center text-xs text-gray-400"
        variants={itemVariants}
      >
        <AlertTriangle size={14} className="mr-1" />
        <span>Essayez de modifier vos filtres pour voir plus de résultats</span>
      </motion.div>
    </motion.div>
  );
};

export default NoResultsFound;