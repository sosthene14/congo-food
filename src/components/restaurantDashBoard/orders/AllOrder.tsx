import {  useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, BarChart3, SlidersHorizontal } from 'lucide-react';
import Select from 'react-select';
import ReactPaginate from 'react-paginate';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useUserOrderStore } from '../../../store/useOrderStore';
import { useDishStore } from '../../../store/useDishStore';
import { OrderDetailsModal } from './OrderDetailsModal';
import { EditOrderModal } from './EditOrderModal';
import { AnalyticsOrder } from './OrderChart';
import { Order, OrderStatus } from '../../../types/order';
import useOrders from '../../../hooks/useOrder';
 import { message } from 'antd';

export const AllOrdersPage = () => {
  const { orders, setOrders } = useUserOrderStore();
  const { dishes } = useDishStore();
  const {   updateOrderStatus, loading } = useOrders();

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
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
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage] = useState(10);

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
      backgroundColor: '#fff',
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

  const statusStyles = {
    [OrderStatus.PENDING]: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    [OrderStatus.CONFIRMED]: { bg: 'bg-blue-100', text: 'text-blue-800' },
    [OrderStatus.PREPARING]: { bg: 'bg-purple-100', text: 'text-purple-800' },
    [OrderStatus.READY_FOR_DELIVERY]: { bg: 'bg-green-100', text: 'text-green-800' },
    [OrderStatus.READY_FOR_PICKUP]: { bg: 'bg-orange-100', text: 'text-orange-800' },
    [OrderStatus.IN_DELIVERY]: { bg: 'bg-indigo-100', text: 'text-indigo-800' },
    [OrderStatus.DELIVERED]: { bg: 'bg-teal-100', text: 'text-teal-800' },
    [OrderStatus.CANCELLED]: { bg: 'bg-red-100', text: 'text-red-800' },
  };

  const sortOptions = [
    { value: 'createdAt_desc', label: 'Date (récent)' },
    { value: 'createdAt_asc', label: 'Date (ancien)' },
    { value: 'totalPrice_desc', label: 'Montant (élevé)' },
    { value: 'totalPrice_asc', label: 'Montant (bas)' },
    { value: 'status_asc', label: 'Statut (priorité)' },
  ];

  const filteredOrders = (orders || []).filter((order: Order) => {
    const matchesSearch =
      order?.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order?.id?.toString().includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const createdAt = order?.createdAt ? new Date(order.createdAt) : null;
    let matchesDate = false;
    if (createdAt) {
      const startDate = new Date(dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      matchesDate = createdAt >= startDate && createdAt <= endDate;
    }
    return matchesSearch && matchesStatus && matchesDate;
  });

  const sortedOrders = [...filteredOrders].sort((a: Order, b: Order) => {
    if (sortOrder.field === 'createdAt') {
      const dateA = a.createdAt ? new Date(a.createdAt) : null;
      const dateB = b.createdAt ? new Date(b.createdAt) : null;
      if (!dateA || !dateB) {
        console.warn(`Invalid dates for sorting: Order ${a.id} (${dateA}), Order ${b.id} (${dateB})`);
        return 0;
      }
      return sortOrder.direction === 'asc'
        ? dateA.getTime() - dateB.getTime()
        : dateB.getTime() - dateA.getTime();
    }
    if (sortOrder.field === 'totalPrice') {
      const totalA = a.totalPrice ?? 0;
      const totalB = b.totalPrice ?? 0;
      return sortOrder.direction === 'asc' ? totalA - totalB : totalB - totalA;
    }
    if (sortOrder.field === 'status') {
      const statusOrder = [
        OrderStatus.PENDING,
        OrderStatus.CONFIRMED,
        OrderStatus.PREPARING,
        OrderStatus.READY_FOR_DELIVERY,
        OrderStatus.READY_FOR_PICKUP,
        OrderStatus.IN_DELIVERY,
        OrderStatus.DELIVERED,
        OrderStatus.CANCELLED,
      ];
      const indexA = statusOrder.indexOf(a.status);
      const indexB = statusOrder.indexOf(b.status);
      return sortOrder.direction === 'asc' ? indexA - indexB : indexB - indexA;
    }
    return 0;
  });

  const pageCount = Math.ceil(sortedOrders.length / itemsPerPage);
  const paginatedOrders = sortedOrders.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected);
  };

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
      color: '#4CAF50',
    },
    {
      name: 'Prête pour récupération',
      value: orders.filter((o) => o.status === OrderStatus.READY_FOR_PICKUP).length,
      color: '#FF9800',
    },
    {
      name: 'En livraison',
      value: orders.filter((o) => o.status === OrderStatus.IN_DELIVERY).length,
      color: '#3F51B5',
    },
    {
      name: 'Livrée',
      value: orders.filter((o) => o.status === OrderStatus.DELIVERED).length,
      color: '#009688',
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
        const createdAt = order.createdAt ? new Date(order.createdAt) : null;
        if (!createdAt) return false;
        return (
          createdAt.getDate() === date.getDate() &&
          createdAt.getMonth() === date.getMonth() &&
          createdAt.getFullYear() === date.getFullYear()
        );
      });
      data.push({
        date: formattedDate,
        commandes: ordersForDay.length,
        montant: ordersForDay.reduce((sum, order) => sum + (order.totalPrice ?? 0), 0),
      });
    }
    return data;
  };

  const timelineData = getOrdersForLastDays(7);

  const dishPopularity = dishes
    .map((dish) => {
      const timesOrdered = orders.reduce((count, order) => {
        const dishInOrder = order?.cart?.find((d) => d.id === dish.id);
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
    <div className="flex w-full flex-col">
      <div className="border-b border-gray-200">
        <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">
              Toutes les Commandes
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
            className="flex-1 w-full mx-auto px-4 py-6 sm:px-6 lg:px-8"
          >
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Filtres</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Rechercher par téléphone ou n° de commande"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
                <div className="relative">
                  <Select
                    options={statusFilterOptions}
                    value={statusFilterOptions.find(
                      (option) => option.value === statusFilter
                    )}
                    onChange={(option) =>
                      setStatusFilter(
                        (option?.value as OrderStatus | 'all') || 'all'
                      )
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
                  <Calendar
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="date"
                    value={format(dateRange.start, 'yyyy-MM-dd')}
                    onChange={(e) =>
                      setDateRange({
                        ...dateRange,
                        start: new Date(e.target.value),
                      })
                    }
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
                <div className="relative">
                  <Calendar
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="date"
                    value={format(dateRange.end, 'yyyy-MM-dd')}
                    onChange={(e) =>
                      setDateRange({
                        ...dateRange,
                        end: new Date(e.target.value),
                      })
                    }
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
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
                        field: field ?? 'defaultField',
                        direction: (direction ?? 'asc') as 'asc' | 'desc',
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

              <div className="p-4 relative">
                {loading ? (
                  <div className="flex justify-center items-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
                  </div>
                ) : paginatedOrders.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Aucune commande trouvée.</p>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          N° Commande
                        </th>
                         <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Client
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Téléphone
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Montant
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Statut
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {paginatedOrders.map((order, index) => (
                        <tr
                          key={order.id}
                          onClick={() => handleOrderClick(order)}
                          className={`hover:bg-gray-50 cursor-pointer ${
                            index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                          }`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            #{order.id}
                          </td>

                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {order.customerName || 'Non renseigné'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {order.phoneNumber || 'Inconnu'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {order.createdAt
                              ? format(new Date(order.createdAt), 'dd MMM yyyy HH:mm', {
                                  locale: fr,
                                })
                              : 'Inconnue'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {(order.totalPrice ?? 0).toFixed(2)} XOF
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                statusStyles[order.status as keyof typeof statusStyles]?.bg || 'bg-gray-100'
                              } ${statusStyles[order.status as keyof typeof statusStyles]?.text || 'text-gray-800'}`}
                            >
                              {statusFilterOptions.find((opt) => opt.value === order.status)?.label ||
                                order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {pageCount > 1 && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <ReactPaginate
                    previousLabel={'Précédent'}
                    nextLabel={'Suivant'}
                    breakLabel={'...'}
                    pageCount={pageCount}
                    marginPagesDisplayed={2}
                    pageRangeDisplayed={3}
                    onPageChange={handlePageChange}
                    containerClassName="flex items-center justify-center space-x-2"
                    pageClassName="px-3 py-1 text-sm"
                    pageLinkClassName="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
                    previousClassName="px-3 py-1 text-sm"
                    previousLinkClassName="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
                    nextClassName="px-3 py-1 text-sm"
                    nextLinkClassName="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
                    breakClassName="px-3 py-1 text-sm"
                    breakLinkClassName="px-3 py-1 text-sm"
                    activeClassName="bg-red-600 text-white"
                    activeLinkClassName="bg-red-600 text-white border-red-600"
                    disabledClassName="opacity-50 cursor-not-allowed"
                  />
                </div>
              )}
            </div>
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
  );
};