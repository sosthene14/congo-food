//@ts-nocheck
import { useDrag } from 'react-dnd';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Clock, Truck, Utensils, Package } from 'lucide-react';
import { useState } from 'react';
import { Spin, message, Input, Select, Modal } from 'antd';
import {   OrderStatus } from '../../../types/order';
import { Dish } from '../../../types/dish';
import useOrders from '../../../hooks/useOrder';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale/fr';

const ItemTypes = {
  ORDER: 'order',
};

 
const cancellationReasons = [
  { value: 'client_request', label: 'Demande du client' },
  { value: 'inventory_issue', label: "Problème d'inventaire" },
  { value: 'delivery_issue', label: 'Problème de livraison' },
  { value: 'order_error', label: "Erreur de commande" },
  { value: 'other', label: 'Autre (préciser)' },
];

const customSelectStyles = {
  control: (provided: any, state: any) => ({
    ...provided,
    border: state.isFocused ? '1px solid #ef4444' : '1px solid #d1d5db',
    borderRadius: '0.375rem',
    padding: '0.25rem 0.5rem',
    boxShadow: state.isFocused ? '0 0 0 2px #fecaca' : 'none',
    '&:hover': {
      borderColor: '#ef4444',
    },
    fontSize: '0.75rem',
    lineHeight: '1.25rem',
  }),
  menu: (provided: any) => ({
    ...provided,
    borderRadius: '0.375rem',
    overflow: 'hidden',
    zIndex: 10,
    fontSize: '0.75rem',
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    backgroundColor: state.isSelected ? '#fef2f2' : state.isFocused ? '#fef2f2' : 'white',
    color: state.isSelected ? '#dc2626' : '#374151',
    '&:hover': {
      backgroundColor: '#fef2f2',
    },
    fontSize: '0.75rem',
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: '#374151',
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: '#9ca3af',
  }),
};

export const OrderCard = ({
  order,
  dishes,
  index,
  onClick,
  onStatusChange
}: IOrder) => {
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancellationCustomReason, setCancellationCustomReason] = useState('');
  const [statusLoading, setStatusLoading] = useState<string | null>(null);
  const { updateOrderStatus } = useOrders();

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ItemTypes.ORDER,
      item: { id: order.id, status: order.status, deliveryMode: order.deliveryMode },
      canDrag: () => [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(order.status),
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [order.id, order.status, order.deliveryMode]
  );

  const getStatusColor = (status: OrderStatus) => {
    const colors = {
      [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
      [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
      [OrderStatus.PREPARING]: 'bg-purple-100 text-purple-800',
      [OrderStatus.READY_FOR_DELIVERY]: 'bg-orange-100 text-orange-800',
      [OrderStatus.READY_FOR_PICKUP]: 'bg-teal-100 text-teal-800',
      [OrderStatus.IN_DELIVERY]: 'bg-indigo-100 text-indigo-800',
      [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
      [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: OrderStatus) => {
    const icons = {
      [OrderStatus.PENDING]: <Clock size={14} />,
      [OrderStatus.CONFIRMED]: <CheckCircle size={14} />,
      [OrderStatus.PREPARING]: <Utensils size={14} />,
      [OrderStatus.READY_FOR_DELIVERY]: <Truck size={14} />,
      [OrderStatus.READY_FOR_PICKUP]: <Package size={14} />,
      [OrderStatus.IN_DELIVERY]: <Truck size={14} />,
      [OrderStatus.DELIVERED]: <CheckCircle size={14} />,
      [OrderStatus.CANCELLED]: <AlertCircle size={14} />,
    };
    return icons[status as keyof typeof icons] || <Clock size={14} />;
  };

  const getStatusText = (status: OrderStatus) => {
    const texts = {
      [OrderStatus.PENDING]: 'En attente',
      [OrderStatus.CONFIRMED]: 'Confirmée',
      [OrderStatus.PREPARING]: 'En préparation',
      [OrderStatus.READY_FOR_DELIVERY]: 'Prête pour livraison',
      [OrderStatus.READY_FOR_PICKUP]: 'Prête pour récupération',
      [OrderStatus.IN_DELIVERY]: 'En livraison',
      [OrderStatus.DELIVERED]: 'Livrée',
      [OrderStatus.CANCELLED]: 'Annulée',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const getDeliveryModeIcon = (deliveryMode: string) => {
    return deliveryMode === 'delivery' ? (
      <Truck size={14} className="text-blue-600" />
    ) : (
      <Package size={14} className="text-green-600" />
    );
  };

  const statusOptions = [
    { value: OrderStatus.PENDING, label: 'En attente' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmée' },
    { value: OrderStatus.PREPARING, label: 'En préparation' },
    { value: OrderStatus.READY_FOR_DELIVERY, label: 'Prête pour livraison' },
    { value: OrderStatus.READY_FOR_PICKUP, label: 'Prête pour récupération' },
    { value: OrderStatus.IN_DELIVERY, label: 'En livraison' },
    { value: OrderStatus.DELIVERED, label: 'Livrée' },
    { value: OrderStatus.CANCELLED, label: 'Annulée' },
  ].filter((option) => {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      [OrderStatus.PREPARING]: [
        order.deliveryMode === 'delivery' ? OrderStatus.READY_FOR_DELIVERY : OrderStatus.READY_FOR_PICKUP,
        OrderStatus.CANCELLED,
      ],
      [OrderStatus.READY_FOR_DELIVERY]: [OrderStatus.IN_DELIVERY, OrderStatus.CANCELLED],
      [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
      [OrderStatus.IN_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };
    return validTransitions[order.status as keyof typeof validTransitions]?.includes(option.value);
  });

  const handleStatusChange = async (
    newStatus: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => {
    setStatusLoading(newStatus);
    try {
      await updateOrderStatus(
        order.id,
        newStatus.toLocaleLowerCase(),
        newStatus === OrderStatus.CANCELLED ? cancellationReason : undefined,
        newStatus === OrderStatus.CANCELLED ? cancellationCustomReason : undefined
      );
      onStatusChange(
        order.id,
        newStatus,
        newStatus === OrderStatus.CANCELLED ? cancellationReason : undefined,
        newStatus === OrderStatus.CANCELLED ? cancellationCustomReason : undefined
      );
      message.success('Statut mis à jour avec succès');
    } catch (error: any) {
      message.error(error.message || 'Erreur lors de la mise à jour du statut');
    } finally {
      setStatusLoading(null);
      setIsCancelModalOpen(false);
      setCancellationReason('');
      setCancellationCustomReason('');
    }
  };

  const handleSelectStatus = (option: any) => {
    if (!option) return;
    console.log('handleSelectStatus', option);
    const newStatus = option  as OrderStatus;
    if (newStatus === OrderStatus.CANCELLED) {
      setIsCancelModalOpen(true);
    } else {
      handleStatusChange(newStatus);
    }
  };

  const handleCancelOrder = async (reason: string, customReason?: string) => {
    await handleStatusChange(OrderStatus.CANCELLED, reason, customReason);
  };

  return (
    <>
      <Modal
        title={`Annuler la commande #${order.orderId}`}
        open={isCancelModalOpen}
        onCancel={() => setIsCancelModalOpen(false)}
        onOk={() => {
          if (!cancellationReason) {
            message.error('Veuillez sélectionner une raison d\'annulation.');
            return;
          }
          if (cancellationReason === 'other' && !cancellationCustomReason.trim()) {
            message.error('Veuillez préciser la raison d\'annulation.');
            return;
          }
          handleCancelOrder(cancellationReason, cancellationReason === 'other' ? cancellationCustomReason : '');
        }}
        okText="Confirmer l'annulation"
        cancelText="Annuler"
        centered
        okButtonProps={{ className: 'bg-red-600 hover:bg-red-700', disabled: !!statusLoading }}
        cancelButtonProps={{ disabled: !!statusLoading }}
      >
        <Spin spinning={!!statusLoading} tip="Annulation en cours...">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Raison de l'annulation
            </label>
            <Select
              options={cancellationReasons}
              value={cancellationReasons.find((reason) => reason.value === cancellationReason)}
              onChange={(option) => {
                setCancellationReason(option?.value || '');
              }}
              styles={customSelectStyles}
              placeholder="Sélectionner une raison"
              isSearchable={false}
              isDisabled={!!statusLoading}
            />
          </div>
          {cancellationReason === 'other' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Préciser la raison
              </label>
              <Input
                value={cancellationCustomReason}
                onChange={(e) => setCancellationCustomReason(e.target.value)}
                placeholder="Entrez la raison de l'annulation"
                disabled={!!statusLoading}
              />
            </div>
          )}
        </Spin>
      </Modal>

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
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 flex items-center justify-center rounded-full ${getStatusColor(
                  order.status
                )}`}
              >
                {getStatusIcon(order.status)}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-semibold text-gray-900">
                    Commande #{order.orderId.toUpperCase()}
                  </h4>
                  {getDeliveryModeIcon(order.deliveryMode)}
                </div>
                <p className="text-xs text-gray-500">{order.customerName || 'Invité'}</p>
                <p className="text-xs text-gray-500">{order.phoneNumber || 'Non fourni'}</p>
                <p className="text-xs text-gray-500">
                  Commande passée le{' '}
                  {format(new Date(order.createdAt), 'd MMMM yyyy à HH:mm', { locale: fr })}
                </p>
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

          <div className="mt-2 border-t border-gray-200 pt-2">
            <h5 className="text-xs font-medium text-gray-700 mb-2">Plats commandés</h5>
            <div className="space-y-2">
              {order.cart.slice(0, 3).map((item: Dish) => {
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
                        {item?.customizationOptions && item.customizationOptions.length > 0 && (
                          <p className="text-xs text-gray-500">
                            Personnalisations:{' '}
                            {item.customizationOptions.map((c) => c).join(', ')}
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
              {order.cart.length > 3 && (
                <p className="text-xs text-gray-500">
                  +{order.cart.length - 3} autre(s) plat(s)...
                </p>
              )}
            </div>
          </div>

          <div className="mt-2 flex justify-end">
            <Select
              options={statusOptions}
              value={null}
              onChange={handleSelectStatus}
              placeholder="Changer statut"
              className="w-40"
              styles={customSelectStyles}
              isSearchable={false}
              isDisabled={!!statusLoading}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      </motion.div>
    </>
  );
};