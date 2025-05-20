
import { useState } from 'react';
import { Menu, Bell, User, RefreshCw } from 'lucide-react';
import { PendingOrdersModal } from './PendingOrdersModal';
import { motion } from 'framer-motion';

import { mockOrders } from '../../mock/orders.mock';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeSection: string;
}

export const Navbar = ({ setSidebarOpen, activeSection }: NavbarProps) => {
  const orders  = mockOrders;
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

   const [isUpdating, ] = useState(false)
  
  


  const hasPendingOrders = orders.some((order) => order.status === 'pending');

  const sectionTitles: Record<string, string> = {
    dashboard: 'Tableau de bord',
    orders: 'Commandes',
    menu: 'Menu',
    profile: 'Profil',
    settings: 'Paramètres',
  };

  return (
    <>
      <header className="bg-white shadow-sm z-10 transform transition-transform duration-500">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <button
              className="md:hidden text-gray-500 hover:text-gray-700 mr-2"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 transition-all duration-300">
              {sectionTitles[activeSection]}
            </h1>
                 
          </div>
          <div className="flex items-center space-x-4">
          <motion.button
                      disabled={isUpdating}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center text-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        aria-label="Mettre à jour la disponibilité des plats"
                      >
                        <RefreshCw size={18} className={`mr-2 ${isUpdating ? 'animate-spin':''}`} />
                        Actualiser
                      </motion.button>
            <button
              className="text-gray-500 hover:text-gray-700 relative transition-transform duration-200 hover:scale-110 active:scale-90"
              onClick={() => setIsOrdersModalOpen(true)}
            >
              <Bell size={20} />
              {hasPendingOrders && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full animate-ping" />
              )}
            </button>
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center transition-transform duration-500 hover:rotate-360">
              <User size={16} className="text-red-600" />
            </div>
            
          </div>
        </div>
      </header>
      <PendingOrdersModal
        isOpen={isOrdersModalOpen}
        onClose={() => setIsOrdersModalOpen(false)}
        orders={orders.filter((order) => order.status === 'pending')}
      />
    </>
  );
};
