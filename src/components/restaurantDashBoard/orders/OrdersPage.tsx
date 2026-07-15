import {   useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  BarChart3
} from 'lucide-react';
import Select from 'react-select';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Spin, Tabs } from 'antd';
import { Order, OrderStatus } from '../../../types/order';
 
import { OrderCard } from './OrderCard';
import { useUserOrderStore } from '../../../store/useOrderStore';
import { useDishStore } from '../../../store/useDishStore';
import useOrders from '../../../hooks/useOrder';
import { OrderDetailsModal } from './OrderDetailsModal';
import { AnalyticsOrder } from './OrderChart';
import { EditOrderModal } from './EditOrderModal';
 
import TabPane from 'antd/es/tabs/TabPane';

 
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

 

 
 
export const OrdersPage = () => {
  const { orders,  } = useUserOrderStore();
  const { dishes } = useDishStore();
  const {   loading } = useOrders();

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
 
  const [ordersPerPage,  ] = useState<number | 'all'>(10);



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

 

  const sortOptions = [
    { value: 'createdAt_desc', label: 'Date (récent)' },
    { value: 'createdAt_asc', label: 'Date (ancien)' },
    { value: 'totalPrice_desc', label: 'Montant (élevé)' },
    { value: 'totalPrice_asc', label: 'Montant (bas)' },
    { value: 'status_asc', label: 'Statut (priorité)' },
  ];

 

  const filteredOrders = (orders || []).filter((order: Order) => {
    const matchesSearch =
      (order.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase())) ??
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

    const statusTabs = [
    { status: 'all', title: 'Tous' },
    { status: OrderStatus.PENDING, title: 'En attente' },
    { status: OrderStatus.CONFIRMED, title: 'Confirmée' },
    { status: OrderStatus.PREPARING, title: 'En préparation' },
    { status: OrderStatus.READY_FOR_DELIVERY, title: 'Prête pour livraison' },
    { status: OrderStatus.READY_FOR_PICKUP, title: 'Prête pour récupération' },
    { status: OrderStatus.IN_DELIVERY, title: 'En livraison' },
    { status: OrderStatus.DELIVERED, title: 'Livrée' },
    { status: OrderStatus.CANCELLED, title: 'Annulée' },
  ];
  return (
  
      <div className="flex h-[100vh] w-full flex-col">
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

        <AnimatePresence mode="wait">
          {!showCharts && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 w-full mx-auto px-4 py-6 sm:px-6 lg:px-8"
            >
              <Spin spinning={loading}>
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

                <div className="bg-white rounded-lg shadow-sm">
                  <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-800">
                      {sortedOrders?.length} commandes trouvées
                    </h3>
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
                  <Tabs defaultActiveKey="all">
                    {statusTabs.map((tab) => (
                      <TabPane tab={`${tab.title} (${sortedOrders.filter(o => tab.status === 'all' || o.status === tab.status).length})`} key={tab.status}>
                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {(tab.status === 'all' ? sortedOrders : sortedOrders.filter(o => o.status === tab.status))
                            .slice(0, ordersPerPage === 'all' ? undefined : ordersPerPage)
                            .map((order, index) => (
                              <OrderCard
                                key={order.id}
                                order={order}
                                dishes={dishes}
                                index={index}
                                onClick={handleOrderClick}
                                onStatusChange={()=> {}}
                                deliveryPersons={[]}
                              />
                            ))}
                        </div>
                      </TabPane>
                    ))}
                  </Tabs>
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
          onStatusChange={() => {}}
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
   );
};