import { useState, useMemo } from 'react';
import { Modal, message } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale/fr';
import { OrderStatus, type Order } from '../../types/order';
import { useDishStore } from '../../store/useDishStore';
import { useUserOrderStore } from '../../store/useOrderStore';
import { OrderDetailsModal } from './orders/OrderDetailsModal';

interface PendingOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PendingOrdersModal = ({ isOpen, onClose }: PendingOrdersModalProps) => {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { dishes } = useDishStore();
  const { orders, setOrders } = useUserOrderStore();

  // Filter orders to show only pending orders for today
  const todayPendingOrders = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return orders.filter((order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt.toISOString().startsWith(today) && order.status === OrderStatus.PENDING;
    });
  }, [orders]);

  const handleEditOrder = () => {
    message.info('Fonctionnalité de modification non implémentée');
  };

  const handleStatusChange = (orderId: string, status: OrderStatus, cancellationReason?: string, cancellationCustomReason?: string) => {
    // Update local state
    const updatedOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status,
            ...(cancellationReason && { cancellationReason }),
            ...(cancellationCustomReason && { cancellationCustomReason }),
            updatedAt: new Date().toISOString(),
          }
        : o
    );
    setOrders(updatedOrders);
    // Close OrderDetailsModal if order is cancelled
    if (status === OrderStatus.CANCELLED) {
      setSelectedOrder(null);
    }
  };

  return (
    <>
      <Modal
        title="Commandes en attente aujourd'hui"
        open={isOpen}
        onCancel={onClose}
        footer={null}
        width={600}
        centered
      >
        <div className="max-h-[60vh] overflow-y-auto">
          {todayPendingOrders.length > 0 ? (
            <div className="space-y-4 mb-4">
              {todayPendingOrders.map((order) => {
                // Map order data to match component expectations
                const mappedOrder = {
                  ...order,
                  clientId: order.userId || order.phoneNumber || 'Invité',
                  total: order.totalPrice,
                  items: order.cart.map((item) => ({
                    dishId: item.id,
                    quantity: item.quantity,
                    price: item.selectedPrice,
                    subtotal: item.selectedPrice * item.quantity,
                    customizations: [], // No customizations in provided data
                  })),
                  delivery: {
                    address:
                      order.deliveryMode === 'delivery'
                        ? `Lat: ${order.deliveryLocation?.latitude}, Lon: ${order.deliveryLocation?.longitude}`
                        : 'Retrait en restaurant',
                  },
                };

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-gray-200 rounded-lg shadow-sm cursor-pointer"
                    onClick={() => setSelectedOrder(mappedOrder)}
                  >
                    <div className="flex items-center p-3">
                      <div className="w-12 h-12 bg-red-100 rounded-md flex items-center justify-center mr-3">
                        <ShoppingBag className="text-red-600" size={24} />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-800">
                          Client: {mappedOrder.clientId}
                        </h4>
                        <div className="flex items-center mt-1">
                          <span className="text-xs text-gray-600 mr-2">
                            {mappedOrder.total.toFixed(2)} XOF
                          </span>
                          <span className="text-xs text-gray-600">
                            {format(new Date(order.createdAt), 'HH:mm', { locale: fr })}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedOrder(expandedOrder === order.id ? null : order.id);
                        }}
                        className="ml-2 text-gray-500 hover:text-gray-700"
                      >
                        {expandedOrder === order.id ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    <AnimatePresence>
                      {expandedOrder === order.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="bg-gray-50 p-3 border-t border-gray-200"
                        >
                          {mappedOrder.items.map((item, index) => {
                            const dish = dishes.find((d) => d.id === item.dishId);
                            return (
                              <div
                                key={index}
                                className="flex items-center justify-between py-2"
                              >
                                <div className="flex items-center gap-2">
                                  <img
                                    src={dish?.imageUrl || '/api/placeholder/40/40'}
                                    alt={dish?.name || 'Plat'}
                                    className="h-10 w-10 rounded-full object-cover"
                                  />
                                  <span className="text-sm text-gray-700">
                                    {dish?.name || 'Plat inconnu'} (x{item.quantity})
                                  </span>
                                </div>
                                <span className="text-sm font-medium text-gray-800">
                                  {item.subtotal.toFixed(2)} XOF
                                </span>
                              </div>
                            );
                          })}
                          {mappedOrder.delivery.address && (
                            <p className="text-xs text-gray-600 mt-2">
                              Adresse: {mappedOrder.delivery.address}
                            </p>
                          )}
                          <p className="text-xs text-gray-600 mt-2">
                            Téléphone: {mappedOrder.phoneNumber}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              Aucune commande en attente aujourd'hui.
            </div>
          )}
        </div>
      </Modal>

      {selectedOrder && (
        <OrderDetailsModal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          order={selectedOrder}
          dishes={dishes}
          onEdit={handleEditOrder}
          onStatusChange={handleStatusChange}
          deliveryPersons={[]}
        />
      )}
    </>
  );
};