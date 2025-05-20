import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Calendar,
  SlidersHorizontal,
  BarChart3,
  X,
} from 'lucide-react';
import Select from 'react-select';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Spin, message } from 'antd';
import { Order, OrderStatus } from '../../../types/order';
import { Dish } from '../../../types/dish';
import { OrderCard } from './OrderCard';
import { useUserOrderStore } from '../../../store/useOrderStore';
import { useDishStore } from '../../../store/useDishStore';
import useOrders from '../../../hooks/useOrder';
import useAuthStore from '../../../store/authStore';
import { OrderDetailsModal } from './OrderDetailsModal';
import { AnalyticsOrder } from './OrderChart';
import { EditOrderModal } from './EditOrderModal';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const ItemTypes = {
  ORDER: 'order',
};

const STATUS_ORDER: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_DELIVERY,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.IN_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

const cancellationReasons = [
  { value: 'client_request', label: 'Demande du client' },
  { value: 'inventory_issue', label: 'Problème d\'inventaire' },
  { value: 'delivery_issue', label: 'Problème de livraison' },
  { value: 'order_error', label: 'Erreur de commande' },
  { value: 'other', label: 'Autre (préciser)' },
];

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
      backgroundColor: state.isSelected
        ? '#fef2f2'
        : state.isFocused
        ? '#fef2f2'
        : 'white',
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

  const handleConfirm = () => {
    if (!selectedReason) {
      setError('Veuillez sélectionner une raison d\'annulation.');
      return;
    }
    if (selectedReason === 'other' && !customReason.trim()) {
      setError('Veuillez préciser la raison d\'annulation.');
      return;
    }
    onConfirm(selectedReason, selectedReason === 'other' ? customReason : undefined);
    setSelectedReason(null);
    setCustomReason('');
    setError(null);
    onClose();
  };

  if (!isOpen || !order) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-lg p-6 w-full max-w-md"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Annuler la commande #{order.id.slice(-8)}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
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
            />
          </div>
        )}
        {error && (
          <div className="mb-4 text-red-500 text-sm">{error}</div>
        )}
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Confirmer l'annulation
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const StatusColumn = ({
  status,
  title,
  orders,
  dishes,
  onStatusChange,
  deliveryPersons,
  onClick,
  ordersPerPage,
}: {
  status: OrderStatus | 'all';
  title: string;
  orders: Order[];
  dishes: Dish[];
  onStatusChange: (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => void;
  deliveryPersons: any[];
  onClick: (order: Order) => void;
  ordersPerPage: number | 'all';
}) => {
  const [showErrorMessage, setShowErrorMessage] = useState(false);
  const [errorMessageText, setErrorMessageText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [pendingCancelOrder, setPendingCancelOrder] = useState<Order | null>(null);

  const validTransitions: { [key in OrderStatus]: OrderStatus[] } = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
    [OrderStatus.PREPARING]: [
      OrderStatus.READY_FOR_DELIVERY,
      OrderStatus.READY_FOR_PICKUP,
      OrderStatus.CANCELLED,
    ],
    [OrderStatus.READY_FOR_DELIVERY]: [OrderStatus.IN_DELIVERY, OrderStatus.CANCELLED],
    [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    [OrderStatus.IN_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
  };

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: ItemTypes.ORDER,
      canDrop: (item: Order) => {
        if (status === 'all') return false;
        const allowedTransitions = validTransitions[item.status] || [];
        if (!allowedTransitions.includes(status as OrderStatus)) return false;
        if (status === OrderStatus.READY_FOR_DELIVERY && item.deliveryMode !== 'delivery') {
          return false;
        }
        if (status === OrderStatus.READY_FOR_PICKUP && item.deliveryMode !== 'pickup') {
          return false;
        }
        return true;
      },
      hover: (item: Order, monitor) => {
        if (monitor.isOver({ shallow: true })) {
          if (status === 'all') {
            setErrorMessageText('Action impossible : statut invalide');
            setShowErrorMessage(true);
          } else if (!validTransitions[item.status]?.includes(status as OrderStatus)) {
            setErrorMessageText(`Action impossible : impossible de passer de ${item.status} à ${status}`);
            setShowErrorMessage(true);
          } else if (status === OrderStatus.READY_FOR_DELIVERY && item.deliveryMode !== 'delivery') {
            setErrorMessageText('Action impossible : commande en mode récupération');
            setShowErrorMessage(true);
          } else if (status === OrderStatus.READY_FOR_PICKUP && item.deliveryMode !== 'pickup') {
            setErrorMessageText('Action impossible : commande en mode livraison');
            setShowErrorMessage(true);
          } else {
            setShowErrorMessage(false);
          }
        } else {
          setShowErrorMessage(false);
        }
      },
      drop: async (item: Order) => {
        if (status === OrderStatus.CANCELLED) {
          setPendingCancelOrder(item);
          setIsCancelModalOpen(true);
        } else if (status !== 'all' && STATUS_ORDER.includes(status as OrderStatus)) {
          setIsLoading(true);
          try {
            await onStatusChange(item.id, status as OrderStatus);
            message.success('Statut mis à jour avec succès');
          } catch (error: any) {
            message.error(error.message || 'Erreur lors de la mise à jour du statut');
          } finally {
            setIsLoading(false);
          }
        }
        setShowErrorMessage(false);
        return { status };
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver({ shallow: true }),
        canDrop: !!monitor.canDrop(),
      }),
    }),
    [status, onStatusChange]
  );

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showErrorMessage) {
      timer = setTimeout(() => {
        setShowErrorMessage(false);
      }, 3000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [showErrorMessage]);

  const handleCancelConfirm = (reason: string, customReason?: string) => {
    if (pendingCancelOrder) {
      setIsLoading(true);
      onStatusChange(pendingCancelOrder.id, OrderStatus.CANCELLED, reason, customReason);
      setIsLoading(false);
    }
    setIsCancelModalOpen(false);
    setPendingCancelOrder(null);
  };

  const displayedOrders = ordersPerPage === 'all' ? orders : orders.slice(0, ordersPerPage);

  return (
    <div
      ref={drop}
      className={`flex-1 p-4 rounded-lg ${
        isOver && canDrop ? 'bg-green-100' : isOver && !canDrop ? 'bg-red-100' : 'bg-white'
      } border border-gray-200 min-w-[250px] relative`}
    >
      <Spin spinning={isLoading}>
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          {title} ({orders.length})
        </h3>
        <AnimatePresence>
          {showErrorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-0 left-0 right-0 bg-red-500 text-white p-2 rounded-t-lg text-center text-sm z-10"
            >
              {errorMessageText}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="space-y-4">
          <AnimatePresence>
            {displayedOrders?.map((order, index) => (
              <OrderCard
                key={order.id}
                order={order}
                dishes={dishes}
                index={index}
                onClick={() => onClick(order)}
                onStatusChange={onStatusChange}
                deliveryPersons={deliveryPersons}
              />
            ))}
          </AnimatePresence>
        </div>
      </Spin>
      <CancelOrderModal
        isOpen={isCancelModalOpen}
        onClose={() => {
          setIsCancelModalOpen(false);
          setPendingCancelOrder(null);
        }}
        onConfirm={handleCancelConfirm}
        order={pendingCancelOrder}
      />
    </div>
  );
};

export const OrdersPage = () => {
  const { orders, setOrders } = useUserOrderStore();
  const { dishes } = useDishStore();
  const { updateOrderStatus, loading } = useOrders();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [showCharts, setShowCharts] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: subDays(new Date(), 7),
    end: new Date(),
  });
  const [sortOrder, setSortOrder] = useState<{
    field: string;
    direction: 'asc' | 'desc';
  }>({
    field: 'createdAt',
    direction: 'desc',
  });
  const [selectedStatuses, setSelectedStatuses] = useState<OrderStatus[]>([
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY_FOR_DELIVERY,
    OrderStatus.READY_FOR_PICKUP,
    OrderStatus.IN_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED,
  ]);
  const [ordersPerPage, setOrdersPerPage] = useState<number | 'all'>(10);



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
      backgroundColor: state.isSelected
        ? '#fef2f2'
        : state.isFocused
        ? '#fef2f2'
        : 'white',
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

  const statusFilterOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: OrderStatus.PENDING, label: 'En attente' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmée' },
    { value: OrderStatus.PREPARING, label: 'En préparation' },
    { value: OrderStatus.READY_FOR_DELIVERY, label: 'Prête pour livraison' },
    { value: OrderStatus.READY_FOR_PICKUP, label: 'Prête pour récupération' },
    { value: OrderStatus.IN_DELIVERY, label: 'En livraison' },
    { value: OrderStatus.DELIVERED, label: 'Livrée' },
    { value: OrderStatus.CANCELLED, label: 'Annulée' },
  ];

  const statusColumnOptions = [
    { value: OrderStatus.PENDING, label: 'En attente' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmée' },
    { value: OrderStatus.PREPARING, label: 'En préparation' },
    { value: OrderStatus.READY_FOR_DELIVERY, label: 'Prête pour livraison' },
    { value: OrderStatus.READY_FOR_PICKUP, label: 'Prête pour récupération' },
    { value: OrderStatus.IN_DELIVERY, label: 'En livraison' },
    { value: OrderStatus.DELIVERED, label: 'Livrée' },
    { value: OrderStatus.CANCELLED, label: 'Annulée' },
  ];

  const sortOptions = [
    { value: 'createdAt_desc', label: 'Date (récent)' },
    { value: 'createdAt_asc', label: 'Date (ancien)' },
    { value: 'totalPrice_desc', label: 'Montant (élevé)' },
    { value: 'totalPrice_asc', label: 'Montant (bas)' },
    { value: 'status_asc', label: 'Statut (priorité)' },
  ];

  const ordersPerPageOptions = [
    { value: 5, label: '5 par colonne' },
    { value: 10, label: '10 par colonne' },
    { value: 20, label: '20 par colonne' },
    { value: 'all', label: 'Tout afficher' },
  ];

  const filteredOrders = (orders || []).filter((order: Order) => {
    const matchesSearch =
      (order.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.userId?.toLowerCase().includes(searchTerm.toLowerCase())) ??
      true;
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesDate =
      new Date(order.createdAt) >= dateRange.start &&
      new Date(order.createdAt) <= dateRange.end;
    return matchesSearch && matchesStatus && matchesDate;
  });

  const sortedOrders = [...filteredOrders].sort((a: Order, b: Order) => {
    if (sortOrder.field === 'createdAt') {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder.direction === 'asc'
        ? dateA.getTime() - dateB.getTime()
        : dateB.getTime() - dateA.getTime();
    }
    if (sortOrder.field === 'totalPrice') {
      return sortOrder.direction === 'asc'
        ? a.totalPrice - b.totalPrice
        : b.totalPrice - a.totalPrice;
    }
    if (sortOrder.field === 'status') {
      const statusOrder = STATUS_ORDER;
      const indexA = statusOrder.indexOf(a.status);
      const indexB = statusOrder.indexOf(b.status);
      return sortOrder.direction === 'asc' ? indexA - indexB : indexB - indexA;
    }
    return 0;
  });

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  const handleStatusChange = async (
    orderId: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ) => {
    try {
      const updatedOrder = await updateOrderStatus(
        orderId,
        status,
        cancellationReason,
        cancellationCustomReason
      );
      setOrders(orders.map((o) => (o.id === orderId ? updatedOrder : o)));
      message.success('Statut mis à jour avec succès');
    } catch (error: any) {
      message.error(error.message || 'Erreur lors de la mise à jour du statut');
    }
  };

  const statusColumns = [
    { status: OrderStatus.PENDING, title: 'En attente' },
    { status: OrderStatus.CONFIRMED, title: 'Confirmée' },
    { status: OrderStatus.PREPARING, title: 'En préparation' },
    { status: OrderStatus.READY_FOR_DELIVERY, title: 'Prête pour livraison' },
    { status: OrderStatus.READY_FOR_PICKUP, title: 'Prête pour récupération' },
    { status: OrderStatus.IN_DELIVERY, title: 'En livraison' },
    { status: OrderStatus.DELIVERED, title: 'Livrée' },
    { status: OrderStatus.CANCELLED, title: 'Annulée' },
  ].filter((column) => selectedStatuses.includes(column.status as OrderStatus));

  const statusChartData = [
    {
      name: 'En attente',
      value: orders.filter((o) => o.status === OrderStatus.PENDING).length,
      color: '#FFC107',
    },
    {
      name: 'Confirmée',
      value: orders.filter((o) => o.status === OrderStatus.CONFIRMED).length,
      color: '#2196F3',
    },
    {
      name: 'En préparation',
      value: orders.filter((o) => o.status === OrderStatus.PREPARING).length,
      color: '#9C27B0',
    },
    {
      name: 'Prête pour livraison',
      value: orders.filter((o) => o.status === OrderStatus.READY_FOR_DELIVERY).length,
      color: '#FF9800',
    },
    {
      name: 'Prête pour récupération',
      value: orders.filter((o) => o.status === OrderStatus.READY_FOR_PICKUP).length,
      color: '#FF5722',
    },
    {
      name: 'En livraison',
      value: orders.filter((o) => o.status === OrderStatus.IN_DELIVERY).length,
      color: '#3F51B5',
    },
    {
      name: 'Livrée',
      value: orders.filter((o) => o.status === OrderStatus.DELIVERED).length,
      color: '#4CAF50',
    },
    {
      name: 'Annulée',
      value: orders.filter((o) => o.status === OrderStatus.CANCELLED).length,
      color: '#F44336',
    },
  ];

  const getOrdersForLastDays = (days: number) => {
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const formattedDate = format(date, 'dd MMM', { locale: fr });

      const ordersForDay = orders.filter((order: Order) => {
        const createdAt = new Date(order.createdAt);
        return (
          createdAt.getDate() === date.getDate() &&
          createdAt.getMonth() === date.getMonth() &&
          createdAt.getFullYear() === date.getFullYear()
        );
      });

      data.push({
        date: formattedDate,
        commandes: ordersForDay.length,
        montant: ordersForDay.reduce((sum, order) => sum + order.totalPrice, 0),
      });
    }
    return data;
  };

  const timelineData = getOrdersForLastDays(7);

  const dishPopularity = dishes
    .map((dish) => {
      const timesOrdered = orders.reduce((count, order) => {
        const dishInOrder = order.cart.find((d) => d.id === dish.id);
        return count + (dishInOrder ? dishInOrder.quantity : 0);
      }, 0);
      return {
        name: dish.name,
        quantité: timesOrdered,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      };
    })
    .sort((a, b) => b.quantité - a.quantité)
    .slice(0, 5);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex  h-[100vh] w-full flex-col">
        <div className="">
          <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-semibold text-gray-900">
                Gestion des Commandes
              </h1>
              <div className="flex space-x-2">
                <motion.button
                  className={`p-2 rounded-lg ${
                    showCharts ? 'bg-gray-200' : 'bg-red-600 text-white'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCharts(false)}
                  title="Afficher la liste des commandes"
                >
                  <SlidersHorizontal size={20} />
                </motion.button>
                <motion.button
                  className={`p-2 rounded-lg ${
                    !showCharts ? 'bg-gray-200' : 'bg-red-600 text-white'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCharts(true)}
                  title="Afficher les graphiques"
                >
                  <BarChart3 size={20} />
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!showCharts && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 w-full mb-auto mx-auto px-4 py-6 sm:px-6 lg:px-8"
            >
              <Spin spinning={loading}>
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="relative">
               
                      <input
                        type="text"
                        placeholder="Rechercher par téléphone, ID ou utilisateur"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div className="relative">
                      <Select
                        options={statusFilterOptions}
                        value={statusFilterOptions.find(
                          (option) => option.value === statusFilter
                        )}
                        onChange={(option) =>
                          setStatusFilter((option?.value as OrderStatus | 'all') || 'all')
                        }
                        styles={customSelectStyles}
                        placeholder="Filtrer par statut"
                        isSearchable={false}
                        components={{
                          DropdownIndicator: () => null,
                          IndicatorSeparator: () => null,
                        }}
                      />
                    </div>
                    <div className="relative z-50">
                      <Select
                      className='z-20'
                        isMulti
                        options={statusColumnOptions}
                        value={statusColumnOptions.filter((option) =>
                          selectedStatuses.includes(option.value as OrderStatus)
                        )}
                        onChange={(options) =>
                          setSelectedStatuses(options.map((opt) => opt.value as OrderStatus))
                        }
                        styles={customSelectStyles}
                        placeholder="Colonnes de statut"
                        isSearchable={false}
                        components={{
                          DropdownIndicator: () => null,
                          IndicatorSeparator: () => null,
                        }}
                      />
                    </div>
                    <div className="relative">
                
                      <input
                        type="date"
                        value={format(dateRange.start, 'yyyy-MM-dd')}
                        onChange={(e) =>
                          setDateRange({
                            ...dateRange,
                            start: new Date(e.target.value),
                          })
                        }
                        className="pl-10 pr-4 py-2 w-full border border-grey-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div className="relative">
                    
                      <input
                        type="date"
                        value={format(dateRange.end, 'yyyy-MM-dd')}
                        onChange={(e) =>
                          setDateRange({
                            ...dateRange,
                            end: new Date(e.target.value),
                          })
                        }
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
                  <div className="px-6  py-4 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex gap-8">
                      <h3 className="text-lg font-medium text-gray-800">
                        {sortedOrders?.length} commandes trouvées
                      </h3>
                      <Select
                        className="w-[300px]"
                        options={ordersPerPageOptions}
                        value={ordersPerPageOptions.find(
                          (option) => option.value === ordersPerPage
                        )}
                        onChange={(option) => setOrdersPerPage(option?.value || 10)}
                        styles={customSelectStyles}
                        placeholder="Nombre de commandes"
                        isSearchable={false}
                        components={{
                          DropdownIndicator: () => null,
                          IndicatorSeparator: () => null,
                        }}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">Trier par:</span>
                      <Select
                        options={sortOptions}
                        value={sortOptions.find(
                          (option) =>
                            option.value === `${sortOrder.field}_${sortOrder.direction}`
                        )}
                        onChange={(option) => {
                          const [field, direction] = option?.value?.split('_') || [
                            'createdAt',
                            'desc',
                          ];
                          setSortOrder({
                            field,
                            direction: direction as 'asc' | 'desc',
                          });
                        }}
                        styles={customSelectStyles}
                        placeholder="Trier par"
                        isSearchable={false}
                        components={{
                          DropdownIndicator: () => null,
                          IndicatorSeparator: () => null,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-row gap-4 p-4 overflow-x-auto">
                    {statusColumns.map((column) => (
                      <StatusColumn
                        key={column.status}
                        status={column.status}
                        title={column.title}
                        orders={sortedOrders.filter((order) => order.status === column.status)}
                        dishes={dishes}
                        onStatusChange={handleStatusChange}
                        deliveryPersons={[]}
                        onClick={handleOrderClick}
                        ordersPerPage={ordersPerPage}
                      />
                    ))}
                  </div>
                </div>
              </Spin>
            </motion.div>
          )}
          {showCharts && (
            <motion.div
              key="charts"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 w-full mx-auto px-4 py-6 sm:px-6 lg:px-8"
            >
              <AnalyticsOrder
                statusChartData={statusChartData}
                timelineData={timelineData}
                dishPopularity={dishPopularity}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <OrderDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder as Order}
          dishes={dishes}
          onEdit={() => {
            setIsDetailsModalOpen(false);
            setIsEditModalOpen(true);
          }}
          onStatusChange={handleStatusChange}
          deliveryPersons={[]}
        />

        <EditOrderModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder as Order}
        />
      </div>
    </DndProvider>
  );
};