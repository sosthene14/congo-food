import React, { useState, useMemo } from 'react';
import { Modal, Badge, Divider, message } from 'antd';
import { Clock, Phone, DollarSign, Truck, User, Utensils } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale/fr';
import { useDishStore } from '../../../store/useDishStore';
import { useUserOrderStore } from '../../../store/useOrderStore';
import { OrderDetailsModal } from './OrderDetailsModal'; // Adjust path as needed
import { Order, OrderStatus } from '../../../types/order';

interface PendingOrdersModalProps {
  isOrdersModalOpen: boolean;
  setIsOrdersModalOpen: (isOpen: boolean) => void;
}

const PendingOrdersModalDash: React.FC<PendingOrdersModalProps> = ({
  isOrdersModalOpen,
  setIsOrdersModalOpen,
}) => {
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

  // Format order ID to show last 8 characters
  const formatOrderId = (id: string): string => {
    return id.substring(id.length - 8).toUpperCase();
  };

  // Get badge color based on status
  const getStatusColor = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-orange-500';
      case OrderStatus.CONFIRMED:
        return 'bg-blue-500';
      case OrderStatus.PREPARING:
        return 'bg-purple-500';
      case OrderStatus.DELIVERED:
        return 'bg-green-500';
      case OrderStatus.CANCELLED:
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Translate status to French
  const translateStatus = (status: OrderStatus): string => {
    const translations = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      preparing: 'En préparation',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return translations[status as keyof typeof translations] || status;
  };

  // Translate delivery mode to French
  const translateDeliveryMode = (mode: Order['deliveryMode']): string => {
    return mode === 'delivery' ? 'Livraison' : 'À emporter';
  };

  // Map order for OrderDetailsModal
  const mapOrder = (order: Order): Order => ({
    ...order,
    clientId: order.customerName || order.phoneNumber || 'Invité',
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
          : 'Non renseigné',
      phoneNumber: order.phoneNumber || 'Non renseigné',
    },
  });

  // Handle edit order (placeholder)
  const handleEditOrder = () => {
    message.info('Fonctionnalité de modification non implémentée');
  };

  // Handle status change
  const handleStatusChange = (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => {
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
    if (status === OrderStatus.CANCELLED) {
      setSelectedOrder(null);
    }
  };

  return (
    <>
      <Modal
        title={
          <div className="flex mt-8 items-center justify-between">
            <div className="flex items-center">
              <Clock className="mr-2 text-yellow-500" size={20} />
              <span className="text-lg font-bold">Commandes en attente aujourd'hui</span>
            </div>
            <Badge
              count={todayPendingOrders.length}
              className="ml-2"
              style={{ backgroundColor: '#ff4d4f' }}
            />
          </div>
        }
        open={isOrdersModalOpen}
        onCancel={() => setIsOrdersModalOpen(false)}
        width={600}
        footer={[
          <button
            key="close"
            className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium"
            onClick={() => setIsOrdersModalOpen(false)}
          >
            Fermer
          </button>,
        ]}
        styles={{
          body: {
            maxHeight: '70vh',
            overflowY: 'auto',
            padding: '1rem',
          }
        }}
      >
        {todayPendingOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Utensils className="text-6xl text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">Aucune commande en attente pour aujourd'hui</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {todayPendingOrders.map((order) => {
              const mappedOrder = mapOrder(order);
              return (
                <li
                  key={order.id}
                  className="py-4 px-3 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      <div
                        className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white"
                      >
                        <User size={20} />
                      </div>
                      <div className="ml-3">
                        <div className="flex items-center">
                          <span className="font-semibold text-gray-800">
                            Commande #{formatOrderId(order.id)}
                          </span>
                          <span
                            className={`ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {translateStatus(order.status)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {format(new Date(order.createdAt), 'HH:mm', { locale: fr })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center font-bold text-green-700">
                        <DollarSign className="mr-1" size={16} />
                        {order.totalPrice.toFixed(2)} XOF
                      </div>
                    </div>
                  </div>

                  <Divider className="my-2" />

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <Phone className="mr-2 text-blue-500" size={16} />
                      <span className="text-sm text-gray-600">
                        {order.phoneNumber || 'Non fourni'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Truck className="mr-2 text-purple-500" size={16} />
                      <span className="text-sm font-medium text-gray-600">
                        {translateDeliveryMode(order.deliveryMode)}
                      </span>
                    </div>
                  </div>

                  {order.cart && order.cart.length > 0 && (
                    <div className="mt-3 bg-gray-50 p-3 rounded-lg">
                      <span className="font-medium text-sm text-gray-700">Articles:</span>
                      <div className="mt-2 space-y-2">
                        {order.cart.map((item) => {
                          const dish = dishes.find((d) => d.id === item.id);
                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between text-sm text-gray-600"
                            >
                              <div className="flex items-center">
                                {item.imageUrl || dish?.imageUrl ? (
                                  <img
                                    src={item.imageUrl || dish?.imageUrl}
                                    alt={dish?.name || 'Plat'}
                                    className="w-8 h-8 rounded-md object-cover mr-2"
                                  />
                                ) : (
                                  <div className="w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center mr-2">
                                    <Utensils className="text-gray-500" size={16} />
                                  </div>
                                )}
                                <span>
                                  {item.quantity}x {dish?.name || 'Plat inconnu'} (
                                  {item.selectedPrice.toFixed(2)} XOF)
                                </span>
                              </div>
                              <span className="font-medium">
                                {(item.quantity * item.selectedPrice).toFixed(2)} XOF
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => setSelectedOrder(mappedOrder)}
                      className="px-4 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors duration-200"
                    >
                      Voir détails
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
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

export default PendingOrdersModalDash;