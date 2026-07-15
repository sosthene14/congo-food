import { useEffect, useState } from 'react';
import { Menu, Bell, User } from 'lucide-react';
import { PendingOrdersModal } from './PendingOrdersModal';
import { HeaderOrderToDelivery } from '../HeaderOrderToDelivery';
import { useUserOrderStore } from '../../store/useOrderStore';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeSection: string;
}

export const Navbar = ({ setSidebarOpen, activeSection }: NavbarProps) => {
  const { orders } = useUserOrderStore();
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

  // Define valid statuses for filtering
  const validStatuses = ['pending', 'preparing'];

  // Get today's date in YYYY-MM-DD format for comparison
  const today = new Date().toISOString().split('T')[0];

  // Filter orders for today that are in "pending" or "preparing" status
  const todaysOrders = orders.filter((order) => {
    const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
    return orderDate === today && validStatuses.includes(order.status);
  });

  useEffect(() => {
    console.log('Today\'s orders (pending or preparing):', todaysOrders);
  }, [orders]);

  const sectionTitles: Record<string, string> = {
    dashboard: 'Tableau de bord',
    orders: 'Commandes',
    menu: 'Menu',
    profile: 'Profil',
    settings: 'Paramètres',
  };

  return (
    <header className="bg-white shadow-sm z-10 cursor-pointer">
      <div className="px-4 sm:px-6 lg:px-8 py-4 cursor-pointer">
        <div className="flex items-center justify-between w-full cursor-pointer">
          {/* Left Section: Menu Button and Title */}
          <div className="flex items-center space-x-4">
            <button
              className="md:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu latéral"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">
              {sectionTitles[activeSection]}
            </h1>
          </div>

          {/* Center Section: Search Form */}
          <div className="flex items-center">
            <HeaderOrderToDelivery />
          </div>

          {/* Right Section: Action Buttons/Icons */}
          <div className="flex items-center space-x-4">
            <button
              className="relative text-gray-500 hover:text-gray-700 transition-transform duration-200 hover:scale-110 active:scale-90"
              onClick={() => setIsOrdersModalOpen(true)}
              aria-label="Voir les commandes en attente ou en préparation"
            >
              <Bell size={20} />
              {todaysOrders.length > 0 && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full animate-ping" />
              )}
            </button>
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center transition-transform duration-500 hover:rotate-360">
              <User size={16} className="text-red-600" />
            </div>
          </div>
        </div>
      </div>
      <PendingOrdersModal
        isOpen={isOrdersModalOpen}
        onClose={() => setIsOrdersModalOpen(false)}
        orders={todaysOrders}
      />
    </header>
  );
};