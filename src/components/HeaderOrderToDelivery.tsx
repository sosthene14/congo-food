
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {  ChevronDown, ChevronUp, Package } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale/fr';
import { useUserOrderStore } from '../store/useOrderStore';
import { useDishStore } from '../store/useDishStore';
import { Order, OrderStatus } from '../types/order';
import { OrderDetailsModal } from './restaurantDashBoard/orders/OrderDetailsModal';

interface DeliveryCardProps {
  order: Order
  dishes: any[];
  onOrderClick: (order: Order) => void;
}

const DeliveryCard: React.FC<DeliveryCardProps> = ({ order, dishes, onOrderClick }) => {
  const totalItems = order.cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOrderClick(order);
  };

  const getDeliveryTime = () => {
    if (order.createdAt) {
      return format(new Date(order.createdAt), 'HH:mm', { locale: fr });
    }
    return 'TBD';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      PREPARING: 'bg-blue-100 text-blue-800 border-blue-200',
      READY_FOR_DELIVERY: 'bg-green-100 text-green-800 border-green-200',
      IN_DELIVERY: 'bg-purple-100 text-purple-800 border-purple-200',
      DELIVERED: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusText = (status: string) => {
    const texts = {
      PENDING: 'En attente',
      PREPARING: 'En préparation',
      READY_FOR_DELIVERY: 'Prête',
      IN_DELIVERY: 'En livraison',
      DELIVERED: 'Livrée',
      CANCELLED: 'Annulée',
    };
    return texts[status as keyof typeof texts] || status;
  };

  console.log(order)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center p-2 bg-white border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="flex-1 flex items-center space-x-2">
        <Package size={16} className="text-gray-400" />
        <div>
          <div className="text-sm font-medium text-gray-800">
            {order.customerName} {order.phoneNumber && <span className="text-xs text-gray-500">({order.customerName})</span>}
          </div>
          <div className="text-xs text-gray-500">#{order.orderId} • {totalItems} article{totalItems > 1 ? 's' : ''}</div>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <div className="text-xs text-gray-600">{getDeliveryTime()}</div>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
          {getStatusText(order.status)}
        </span>
      </div>
    </motion.div>
  );
};

export const HeaderOrderToDelivery = () => {
  const { orders } = useUserOrderStore();
  const { dishes } = useDishStore();
  const [enrichedOrders, setEnrichedOrders] = useState<Order[]>([]);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);


  // Enrichir les commandes avec clientName et companyName
  
  // Filtrer les commandes pour aujourd'hui : PENDING, PREPARING, READY_FOR_DELIVERY avec scheduledDeliveryDate = aujourd'hui
  const todayOrders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return orders
      .filter(order => {
        const deliveryDate = order.createdAt ? new Date(order.createdAt) : null;
        return (
          deliveryDate && deliveryDate >= today && deliveryDate < tomorrow &&
          [OrderStatus.PENDING, OrderStatus.PREPARING, OrderStatus.READY_FOR_DELIVERY].includes(order.status)
        );
      })
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date();
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date();
        return dateA.getTime() - dateB.getTime();
      });
  }, [orders]);

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  useEffect(() => {
    setEnrichedOrders(todayOrders);
  }, [todayOrders]);

 

  return (
    <>
      <OrderDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        dishes={dishes}
        onEdit={() => {}}
        onStatusChange={(orderId, status) => {
          // Handle status change if needed
        }}
        deliveryPersons={[]}
      />
      <div className="relative ml-4">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex bg-red-500 text-white rounded-full py-2 px-4 items-center text-sm font-medium text-gray-700"
        >
          <Package size={16} className="mr-1" />
          {enrichedOrders.length} commande{enrichedOrders.length > 1 ? 's' : ''} à livrer aujourd'hui
          {isDropdownOpen ? <ChevronUp size={16} className="ml-1" /> : <ChevronDown size={16} className="ml-1" />}
        </button>
        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute z-10  mt-2 w-[400px] bg-white rounded-lg shadow-lg max-h-64 overflow-y-auto"
            >
              {enrichedOrders.length === 0 ? (
                <div className="p-4 text-sm text-gray-500">Aucune commande à livrer aujourd'hui</div>
              ) : (
                enrichedOrders.map((order) => (
                  <DeliveryCard
                    key={order.id}
                    order={order}
                    dishes={dishes}
                    onOrderClick={handleOrderClick}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};