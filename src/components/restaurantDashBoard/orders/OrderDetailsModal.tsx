import { useState } from 'react';
import { Modal, Spin, message } from 'antd';
import { AlertCircle, CheckCircle, Clock, Minus, X } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale/fr';
import Select from 'react-select';
import axios from 'axios';
import { Order, OrderStatus} from '../../../types/order';
import { Dish } from '../../../types/dish';

// Predefined cancellation reasons
const cancellationReasons = [
  { value: 'client_request', label: 'Demande du client' },
  { value: 'inventory_issue', label: "Problème d'inventaire" },
  { value: 'delivery_issue', label: 'Problème de livraison' },
  { value: 'order_error', label: "Erreur de commande" },
  { value: 'other', label: 'Autre (préciser)' },
];

interface ITimeLine {
  status: string;
  label: string;
  time: string;
  reason?: string;
}

interface IOrderDetails {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  dishes: Dish[];
  onEdit: () => void;
  onStatusChange: (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => void;
  deliveryPersons: never[];
}

interface CancelOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, customReason?: string) => void;
  order: Order | null;
}

const CancelOrderModal = ({ isOpen, onClose, onConfirm, order }: CancelOrderModalProps) => {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [customReason, setCustomReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      fontSize: '0.875rem',
      lineHeight: '1.25rem',
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: '0.375rem',
      overflow: 'hidden',
      zIndex: 10,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#fef2f2' : state.isFocused ? '#fef2f2' : 'white',
      color: state.isSelected ? '#dc2626' : '#374151',
      '&:hover': {
        backgroundColor: '#fef2f2',
      },
      fontSize: '0.875rem',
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

  const handleConfirm = async () => {
    if (!selectedReason) {
      setError('Veuillez sélectionner une raison d\'annulation.');
      return;
    }
    if (selectedReason === 'other' && !customReason.trim()) {
      setError('Veuillez préciser la raison d\'annulation.');
      return;
    }
    setLoading(true);
    try {
      await onConfirm(selectedReason, selectedReason === 'other' ? customReason : '');
      message.success('Commande annulée avec succès.');
      onClose();
    } catch (error: any) {
      message.error(error.message || "Erreur lors de l'annulation de la commande.");
    } finally {
      setLoading(false);
      setSelectedReason(null);
      setCustomReason('');
      setError(null);
    }
  };

  if (!isOpen || !order) return null;

  return (
    <Modal
      title={`Annuler la commande #${order.id}`}
      open={isOpen}
      onCancel={onClose}
      onOk={handleConfirm}
      okText="Confirmer l'annulation"
      cancelText="Annuler"
      centered
      okButtonProps={{ className: 'bg-red-600 hover:bg-red-700', disabled: loading }}
      cancelButtonProps={{ disabled: loading }}
    >
      <Spin spinning={loading} tip="Annulation en cours...">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Raison de l'annulation
          </label>
          <Select
            options={cancellationReasons}
            value={cancellationReasons.find((reason) => reason.value === selectedReason)}
            onChange={(option) => {
              setSelectedReason(option?.value || null);
              setError(null);
            }}
            styles={customSelectStyles}
            placeholder="Sélectionner une raison"
            isSearchable={false}
            isDisabled={loading}
          />
        </div>
        {selectedReason === 'other' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Préciser la raison
            </label>
            <input
              type="text"
              value={customReason}
              onChange={(e) => {
                setCustomReason(e.target.value);
                setError(null);
              }}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Entrez la raison de l'annulation"
              disabled={loading}
            />
          </div>
        )}
        {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
      </Spin>
    </Modal>
  );
};

export const OrderDetailsModal = ({
  isOpen,
  onClose,
  order,
  dishes,
  onEdit,
  onStatusChange,
  deliveryPersons,
}: IOrderDetails) => {
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'actions'>('details');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      preparing: 'bg-blue-100 text-blue-800 border-blue-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusText = (status: string) => {
    const texts = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      preparing: 'En préparation',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const getOrderTimeline = (order: Order) => {
    const timeline: ITimeLine[] = [
      {
        status: 'pending',
        label: 'Commande reçue',
        time: new Date(order.createdAt).toISOString(),
      },
    ];

    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CANCELLED) {
      timeline.push({
        status: 'preparing',
        label: 'En préparation',
        time: new Date(order.updatedAt).toISOString(),
      });
    }

    if (order.status === OrderStatus.DELIVERED) {
      timeline.push({
        status: 'delivered',
        label: 'Livrée',
        time: new Date(order.updatedAt).toISOString(),
      });
    }

    if (order.status === OrderStatus.CANCELLED) {
      timeline.push({
        status: 'cancelled',
        label: 'Annulée',
        time: new Date(order.updatedAt).toISOString(),
        reason: order.cancellationReason
          ? `${getCancellationReasonText(order.cancellationReason)}${
              order.cancellationCustomReason ? `: ${order.cancellationCustomReason}` : ''
            }`
          : undefined,
      });
    }

    return timeline.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  };

  const getCancellationReasonText = (reason: string) => {
    const reasonMap = {
      client_request: 'Demande du client',
      inventory_issue: "Problème d'inventaire",
      delivery_issue: 'Problème de livraison',
      order_error: "Erreur de commande",
      other: 'Autre',
    };
    return reasonMap[reason as keyof typeof reasonMap] || reason;
  };

  const handleStatusChange = async (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => {
    setLoading(true);
    try {
      // Make API call to update order status
      await axios.patch(
        `/api/orders/${orderId}`,
        {
          status,
          ...(cancellationReason && { cancellationReason }),
          ...(cancellationCustomReason && { cancellationCustomReason }),
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`, // Adjust based on your auth setup
          },
        }
      );
      onStatusChange(orderId, status, cancellationReason, cancellationCustomReason);
      message.success('Statut de la commande mis à jour avec succès.');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Erreur lors de la mise à jour du statut.');
    } finally {
      setLoading(false);
    }
  };

  const openConfirmDialog = (status: OrderStatus) => {
    setPendingStatus(status);
    setIsConfirmOpen(true);
  };

  const handleConfirmStatusChange = () => {
    if (pendingStatus) {
      handleStatusChange(order.id, pendingStatus);
      setIsConfirmOpen(false);
      setPendingStatus(null);
    }
  };

  const handleCancelConfirm = () => {
    setIsConfirmOpen(false);
    setPendingStatus(null);
  };

  const handleOpenCancelModal = () => {
    setIsCancelModalOpen(true);
  };

  const handleCancelOrder = async (reason: string, customReason?: string) => {
    await handleStatusChange(order.id, OrderStatus.CANCELLED, reason, customReason);
    setIsCancelModalOpen(false);
  };

  if (!order) return null;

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
    <>
      <Modal
        title={
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-semibold text-gray-800">Commande #{mappedOrder.id}</h2>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                mappedOrder.status
              )}`}
            >
              {getStatusText(mappedOrder.status)}
            </span>
          </div>
        }
        open={isOpen}
        onCancel={onClose}
        footer={null}
        width={1000}
        centered
        closeIcon={<X size={20} className="text-gray-500 hover:text-gray-700" />}
        className="max-h-[80vh] overflow-y-auto"
      >
        <Spin spinning={loading} tip="Traitement en cours...">
          <div className="flex border-b border-gray-200">
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'details'
                  ? 'text-red-600 border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('details')}
            >
              Détails
            </button>
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'timeline'
                  ? 'text-red-600 border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('timeline')}
            >
              Suivi
            </button>
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'actions'
                  ? 'text-red-600 border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('actions')}
            >
              Actions
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Client</h3>
                    <p className="text-lg font-medium text-gray-800">{mappedOrder.clientId}</p>
                  </div>
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Total</h3>
                    <p className="text-2xl font-bold text-gray-800">
                      {mappedOrder.total.toFixed(2)} XOF
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Date de commande</h3>
                    <p className="text-gray-800">
                      {format(new Date(mappedOrder.createdAt), 'd MMMM yyyy à HH:mm', {
                        locale: fr,
                      })}
                    </p>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Mode de livraison</h3>
                    <p className="text-gray-800">
                      {mappedOrder.deliveryMode === 'delivery' ? 'Livraison' : 'Retrait'}
                    </p>
                  </div>
                  {mappedOrder.delivery.address && (
                    <div className="mt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Adresse de livraison
                      </h3>
                      <p className="text-gray-800">{mappedOrder.delivery.address}</p>
                    </div>
                  )}
                  {mappedOrder.phoneNumber && (
                    <div className="mt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Téléphone</h3>
                      <p className="text-gray-800">{mappedOrder.phoneNumber}</p>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-4">Articles commandés</h3>
                  <div className="space-y-4">
                    {mappedOrder.items.map((item) => {
                      const dish = dishes.find((d) => d.id === item.dishId);
                      return (
                        <div
                          key={item.dishId}
                          className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex"
                        >
                          <div className="w-20 h-20 bg-gray-200 flex-shrink-0">
                            {dish?.imageUrl && (
                              <img
                                src={dish.imageUrl}
                                alt={dish.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 p-3 flex justify-between items-center">
                            <div>
                              <h4 className="font-medium text-gray-800">
                                {dish?.name || 'Plat inconnu'}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {item.price.toFixed(2)} XOF / unité
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="inline-block bg-gray-100 rounded-full px-3 py-1 text-sm font-medium text-gray-800">
                                x{item.quantity}
                              </span>
                              <p className="mt-1 font-medium text-gray-800">
                                {item.subtotal.toFixed(2)} XOF
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="px-4">
                <div className="relative">
                  {getOrderTimeline(mappedOrder).map((step, index) => (
                    <div key={`${step.status}-${index}`} className="relative pb-8">
                      {index < getOrderTimeline(mappedOrder).length - 1 && (
                        <div
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex items-start">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${getStatusColor(
                            step.status
                          )}`}
                        >
                          {step.status === 'pending' && <Clock size={16} />}
                          {step.status === 'preparing' && <Minus size={16} />}
                          {step.status === 'delivered' && <CheckCircle size={16} />}
                          {step.status === 'cancelled' && <AlertCircle size={16} />}
                        </div>
                        <div className="ml-4 min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900">{step.label}</div>
                          <div className="mt-1 text-sm text-gray-500">
                            {step.time && !isNaN(Date.parse(step.time))
                              ? format(new Date(step.time), 'd MMMM yyyy à HH:mm', { locale: fr })
                              : 'En attente'}
                            {step.reason && (
                              <p className="mt-1 text-xs text-gray-600">Raison: {step.reason}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'actions' && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-4">Changer le statut</h3>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    disabled={mappedOrder.status !== OrderStatus.PENDING || loading}
                    onClick={() => openConfirmDialog(OrderStatus.PREPARING)}
                    className={`inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                      mappedOrder.status !== OrderStatus.PENDING || loading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2`}
                  >
                    {loading && pendingStatus === OrderStatus.PREPARING ? (
                      <Spin size="small" className="mr-2" />
                    ) : null}
                    Commencer la préparation
                  </button>
                  <button
                    disabled={mappedOrder.status !== OrderStatus.PREPARING || loading}
                    onClick={() => openConfirmDialog(OrderStatus.DELIVERED)}
                    className={`inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                      mappedOrder.status !== OrderStatus.PREPARING || loading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2`}
                  >
                    {loading && pendingStatus === OrderStatus.DELIVERED ? (
                      <Spin size="small" className="mr-2" />
                    ) : null}
                    Marquer comme livré
                  </button>
                </div>
                {mappedOrder.status === OrderStatus.PENDING && (
                  <div className="mt-6 border-t border-gray-200 pt-6">
                    <button
                      onClick={onEdit}
                      className="inline-flex justify-center items-center px-4 py-2 w-full border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 mb-3"
                    >
                      Modifier la commande
                    </button>
                    <button
                      disabled={loading}
                      onClick={handleOpenCancelModal}
                      className={`inline-flex justify-center items-center px-4 py-2 w-full border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                        loading
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2`}
                    >
                      {loading && isCancelModalOpen ? (
                        <Spin size="small" className="mr-2" />
                      ) : null}
                      Annuler la commande
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </Spin>
      </Modal>

      <Modal
        title="Confirmer le changement de statut"
        open={isConfirmOpen}
        onCancel={handleCancelConfirm}
        onOk={handleConfirmStatusChange}
        okText="Confirmer"
        cancelText="Annuler"
        centered
        okButtonProps={{ className: 'bg-indigo-600 hover:bg-indigo-700', disabled: loading }}
        cancelButtonProps={{ disabled: loading }}
      >
        <Spin spinning={loading} tip="Traitement en cours...">
          <p className="text-sm text-gray-500">
            Voulez-vous vraiment changer le statut de la commande #{mappedOrder.id} à{' '}
            <span className="font-medium">{getStatusText(pendingStatus || '')}</span> ?
          </p>
        </Spin>
      </Modal>

      <CancelOrderModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelOrder}
        order={mappedOrder}
      />
    </>
  );
};