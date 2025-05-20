import { useDrag } from 'react-dnd';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Clock, Minus, Truck, Utensils } from 'lucide-react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment, useState } from 'react';
import { Spin, message, Input } from 'antd';
import { Order, OrderStatus } from '../../../types/order';
import { Dish } from '../../../types/dish';
import useOrders from '../../../hooks/useOrder';

// Define the drag item type
const ItemTypes = {
  ORDER: 'order',
};

export interface IOrder {
  order: Order;
  dishes: Dish[];
  index: number;
  onClick: (order: Order) => void;
  onStatusChange: (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => void;
  deliveryPersons: any[];
}

export const OrderCard = ({
  order,
  dishes,
  index,
  onClick,
  onStatusChange,
  deliveryPersons,
}: IOrder) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<{
    orderId: string;
    status: OrderStatus;
  } | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancellationCustomReason, setCancellationCustomReason] = useState('');
  const [statusLoading, setStatusLoading] = useState<string | null>(null); // Track loading for specific status
  const { updateOrderStatus } = useOrders();

  // Set up drag functionality
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ItemTypes.ORDER,
      item: { id: order.id, status: order.status },
      canDrag: () => [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(order.status),
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [order.id, order.status]
  );

  const getStatusColor = (status: OrderStatus) => {
    const colors = {
      [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
      [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
      [OrderStatus.PREPARING]: 'bg-purple-100 text-purple-800',
      [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
      [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: OrderStatus) => {
    const icons = {
      [OrderStatus.PENDING]: <Clock size={14} />,
      [OrderStatus.CONFIRMED]: <CheckCircle size={14} />,
      [OrderStatus.PREPARING]: <Minus size={14} />,
      [OrderStatus.DELIVERED]: <CheckCircle size={14} />,
      [OrderStatus.CANCELLED]: <AlertCircle size={14} />,
    };
    return icons[status] || <Clock size={14} />;
  };

  const getStatusText = (status: OrderStatus) => {
    const texts = {
      [OrderStatus.PENDING]: 'En attente',
      [OrderStatus.CONFIRMED]: 'Confirmée',
      [OrderStatus.PREPARING]: 'En préparation',
      [OrderStatus.DELIVERED]: 'Livrée',
      [OrderStatus.CANCELLED]: 'Annulée',
    };
    return texts[status] || status;
  };

  const openConfirmDialog = (orderId: string, newStatus: OrderStatus) => {
    setPendingStatus({ orderId, status: newStatus });
    setCancellationReason('');
    setCancellationCustomReason('');
    setIsConfirmOpen(true);
  };

  const confirmStatusChange = async () => {
    if (!pendingStatus) return;

    setStatusLoading(pendingStatus.status);
    try {
      await updateOrderStatus(
        pendingStatus.orderId,
        pendingStatus.status,
        pendingStatus.status === OrderStatus.CANCELLED ? cancellationReason : undefined,
        pendingStatus.status === OrderStatus.CANCELLED ? cancellationCustomReason : undefined
      );
      onStatusChange(
        pendingStatus.orderId,
        pendingStatus.status,
        pendingStatus.status === OrderStatus.CANCELLED ? cancellationReason : undefined,
        pendingStatus.status === OrderStatus.CANCELLED ? cancellationCustomReason : undefined
      );
      message.success('Statut mis à jour avec succès');
    } catch (error: any) {
      message.error(error.message || 'Erreur lors de la mise à jour du statut');
    } finally {
      setStatusLoading(null);
      setIsConfirmOpen(false);
      setPendingStatus(null);
    }
  };

  const cancelConfirm = () => {
    setIsConfirmOpen(false);
    setPendingStatus(null);
    setCancellationReason('');
    setCancellationCustomReason('');
  };

  return (
    <>
      {/* Confirmation Dialog */}
      <Transition appear show={isConfirmOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[150]" onClose={cancelConfirm}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-lg bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title as="h3" className="text-lg font-medium text-gray-900">
                    Confirmer le changement de statut
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Confirmez-vous le changement à "{pendingStatus ? getStatusText(pendingStatus.status) : ''}" ?
                    </p>
                    {pendingStatus?.status === OrderStatus.CANCELLED && (
                      <div className="mt-4 space-y-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700">Raison de l'annulation</label>
                          <Input
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
                            placeholder="Ex: Rupture de stock"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700">Détails supplémentaires</label>
                          <Input.TextArea
                            value={cancellationCustomReason}
                            onChange={(e) => setCancellationCustomReason(e.target.value)}
                            placeholder="Ex: Ingrédients indisponibles"
                            className="mt-1"
                            rows={3}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex justify-end gap-2">
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onClick={cancelConfirm}
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onClick={confirmStatusChange}
                      disabled={statusLoading !== null}
                    >
                      {statusLoading ? <Spin size="small" className="mr-2" /> : null}
                      Confirmer
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Order Card */}
      <motion.div
        ref={drag}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
        className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 cursor-move"
        onClick={(e) => {
          e.preventDefault();
          if (!isDragging) onClick(order);
        }}
      >
        <div className="px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 flex items-center justify-center rounded-full ${getStatusColor(
                  order.status
                )}`}
              >
                {getStatusIcon(order.status)}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900">
                  Commande #{order.id.slice(-8).toUpperCase()}
                </h4>
                <p className="text-xs text-gray-500">{order.phoneNumber || order.userId || 'Invité'}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{order.totalPrice.toFixed(2)} XOF</p>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                  order.status
                )}`}
              >
                {getStatusIcon(order.status)}
                <span className="ml-1">{getStatusText(order.status)}</span>
              </span>
            </div>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-3 px-4 pb-3 border-t border-gray-200"
              >
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <h5 className="text-xs font-medium text-gray-700 mb-2">Plats commandés</h5>
                    <div className="space-y-2">
                      {order.cart.map((item: CartItem) => {
                        const dish = dishes.find((d) => d.id === item.id);
                        return dish ? (
                          <div key={item.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-md bg-gray-100 overflow-hidden">
                                {dish.imageUrl ? (
                                  <img
                                    src={dish.imageUrl}
                                    alt={dish.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Utensils className="text-gray-500 m-auto" size={16} />
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-gray-800">{dish.name}</p>
                                {item.customizations && item.customizations.length > 0 && (
                                  <p className="text-xs text-gray-500">
                                    Personnalisations:{' '}
                                    {item.customizations.map((c) => c.option).join(', ')}
                                  </p>
                                )}
                                <p className="text-xs text-gray-600">
                                  {item.selectedPrice.toFixed(2)} XOF x {item.quantity}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs font-medium text-gray-600">
                              {(item.selectedPrice * item.quantity).toFixed(2)} XOF
                            </p>
                          </div>
                        ) : (
                          <div key={item.id} className="text-xs text-gray-500">
                            Plat inconnu (ID: {item.id})
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-medium text-gray-700 mb-2">Actions rapides</h5>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openConfirmDialog(order.id, OrderStatus.CONFIRMED);
                        }}
                        disabled={order.status !== OrderStatus.PENDING || statusLoading !== null}
                        className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                          order.status !== OrderStatus.PENDING || statusLoading !== null
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {statusLoading === OrderStatus.CONFIRMED && (
                          <Spin size="small" className="mr-2" />
                        )}
                        Confirmer
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openConfirmDialog(order.id, OrderStatus.PREPARING);
                        }}
                        disabled={order.status !== OrderStatus.CONFIRMED || statusLoading !== null}
                        className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                          order.status !== OrderStatus.CONFIRMED || statusLoading !== null
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                      >
                        {statusLoading === OrderStatus.PREPARING && (
                          <Spin size="small" className="mr-2" />
                        )}
                        Préparer
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openConfirmDialog(order.id, OrderStatus.DELIVERED);
                        }}
                        disabled={order.status !== OrderStatus.PREPARING || statusLoading !== null}
                        className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                          order.status !== OrderStatus.PREPARING || statusLoading !== null
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                      >
                        {statusLoading === OrderStatus.DELIVERED && (
                          <Spin size="small" className="mr-2" />
                        )}
                        Livrer
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openConfirmDialog(order.id, OrderStatus.CANCELLED);
                        }}
                        disabled={
                          ![OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(
                            order.status
                          ) || statusLoading !== null
                        }
                        className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                          ![OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(
                            order.status
                          ) || statusLoading !== null
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        {statusLoading === OrderStatus.CANCELLED && (
                          <Spin size="small" className="mr-2" />
                        )}
                        Annuler
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-2 flex justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="text-xs text-blue-600 hover:text-blue-800 focus:outline-none transition-colors"
            >
              {isExpanded ? 'Masquer les détails' : 'Afficher les détails'}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
};