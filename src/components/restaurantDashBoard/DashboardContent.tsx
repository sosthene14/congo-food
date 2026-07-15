import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat,
  ShoppingBag,
  DollarSign,
  User,
} from 'lucide-react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnSort,
} from '@tanstack/react-table';
import { DashboardCard } from './DashboardCard';
import { DishManagement } from './dish/DishManagement';
import { NewDishesModal } from './dish/NewDishModal';
import RestaurantManagement from './restaurantManagement/DashRestautManagement';
import { useCategoryApi } from '../../hooks/useCategories';
import { useUserOrderStore } from '../../store/useOrderStore';
import useAuthStore from '../../store/authStore';
import { useDishStore } from '../../store/useDishStore';
import useOrders from '../../hooks/useOrder';
import PendingOrdersModalDash from './orders/PendingOrderDash';
import { OrdersPage } from './orders/OrdersPage';
import { AllOrdersPage } from './orders/AllOrder';
import { UserProfil } from './profil/ChefProfile';
import { useIngredients } from '../../hooks/useIngredients';
import { Order } from '../../types/order';
import { OrderDetailsModal } from './orders/OrderDetailsModal';

// Interfaces alignées avec les données réelles
interface DeliveryLocation {
  latitude: number;
  longitude: number;
  id: string;
}

 

interface Dish {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  isAvailable: boolean;
}

interface DashboardContentProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

export const DashboardContent = ({ activeSection, setActiveSection }: DashboardContentProps) => {
  const [sorting, setSorting] = useState<ColumnSort[]>([]);
  const [isDishesModalOpen, setIsDishesModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [error] = useState<string | null>(null);
  const { dishes } = useDishStore();
  const { user } = useAuthStore();
  const { orders } = useUserOrderStore();
  const {  loading, error: ordersError } = useOrders();



  // Charger les catégories
  const { fetchCategories } = useCategoryApi();
  useEffect(() => {
    fetchCategories();
  }, []);

  // Redirection vers la racine si l'utilisateur est connecté
  useEffect(() => {
    const currentPath = window.location.pathname;
    if (user && currentPath !== '/') {
      window.history.replaceState(null, 'Dashboard', '/');
    }
  }, [user]);

  // Calcul des nouveaux plats de la semaine
  const newDishesThisWeek = useMemo(() => {
    const oneWeekAgo = Date.now() - 7 * 86400000;
    return dishes.filter((dish) => {
      const dishDate = new Date(dish.createdAt || dish.updatedAt || Date.now());
      return dishDate >= new Date(oneWeekAgo) && dish.isAvailable;
    });
  }, [dishes]);

  // Calcul des commandes en attente aujourd'hui
  const todayPendingOrders = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return orders.filter((order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt.toISOString().startsWith(today) && order.status === 'pending';
    });
  }, [orders]);

  // Cartes du tableau de bord
  const dashboardCards = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const todayOrders = orders.filter((order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt.toISOString().startsWith(today);
    });
    const yesterdayOrders = orders.filter((order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt.toISOString().startsWith(yesterday);
    });

    const todayCount = todayOrders.length;
    const yesterdayCount = yesterdayOrders.length;
    const ordersTrend = yesterdayCount
      ? ((todayCount - yesterdayCount) / yesterdayCount) * 100
      : todayCount > 0
      ? 100
      : 0;

    const availableDishes = dishes.filter((dish) => dish.isAvailable).length;

    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const yesterdayRevenue = yesterdayOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const revenueTrend = yesterdayRevenue
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
      : todayRevenue > 0
      ? 100
      : 0;

    return [
      {
        title: 'Commandes aujourd’hui',
        value: todayCount.toString(),
        subtext: `${ordersTrend >= 0 ? '+' : ''}${ordersTrend.toFixed(1)}% par rapport à hier`,
        trend: ordersTrend >= 0 ? 'up' : 'down',
        color: ordersTrend >= 0 ? 'text-green-600' : 'text-orange-600',
        icon: ShoppingBag,
        id: 'orders',
      },
      {
        title: 'Plats disponibles',
        value: availableDishes.toString(),
        subtext: `${newDishesThisWeek.length} nouveauté${newDishesThisWeek.length > 1 ? 'x' : ''} cette semaine`,
        trend: 'neutral',
        color: 'text-gray-500',
        icon: ChefHat,
        id: 'plats',
      },
      {
        title: 'CA du jour',
        value: `${todayRevenue.toFixed(2)} XOF`,
        subtext: `${revenueTrend >= 0 ? '+' : ''}${revenueTrend.toFixed(1)}% par rapport à hier`,
        trend: revenueTrend >= 0 ? 'up' : 'down',
        color: revenueTrend >= 0 ? 'text-green-600' : 'text-orange-600',
        icon: DollarSign,
        id: 'revenue',
      },
    ];
  }, [orders, dishes, newDishesThisWeek]);

  // Définition des colonnes pour la table
  const columnHelper = createColumnHelper<Order>();

  const columns = useMemo(
    () => [
      columnHelper.accessor('customerName', {
        header: 'Client',
        cell: (info) => (
          <div className="flex items-center">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
              <User size={14} className="text-orange-600" />
            </div>
            <span className="text-sm">{info.getValue() || 'Invité'}</span>
          </div>
        ),
      }),
      columnHelper.accessor('totalPrice', {
        header: 'Montant',
        cell: (info) => (
          <span className="font-medium text-sm">{info.getValue().toFixed(2)} XOF</span>
        ),
      }),
      columnHelper.accessor('status', {
        header: 'Statut',
        cell: (info) => {
          const status = info.getValue();
          const statusStyles = {
            pending: { bg: 'bg-gray-200', text: 'text-gray-800', label: 'En attente' },
            confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Confirmée' },
            preparing: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En préparation' },
            delivered: { bg: 'bg-green-100', text: 'text-green-800', label: 'Livrée' },
            cancelled: { bg: 'bg-red-100', text: 'text-orange-800', label: 'Annulée' },
          };
          const { bg, text, label } = statusStyles[status as keyof typeof statusStyles] || {
            bg: 'bg-gray-100',
            text: 'text-gray-800',
            label: status,
          };
          return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
              {label}
            </span>
          );
        },
      }),
      columnHelper.accessor('createdAt', {
        header: 'Date',
        cell: (info) => {
          const date = new Date(info.getValue());
          return (
            <span className="text-sm">
              {date.getDate().toString().padStart(2, '0')}/
              {(date.getMonth() + 1).toString().padStart(2, '0')}/
              {date.getFullYear()} {date.getHours().toString().padStart(2, '0')}:
              {date.getMinutes().toString().padStart(2, '0')}
            </span>
          );
        },
      }),
    ],
    [columnHelper]
  );

  // Commandes récentes
  const recentOrders = useMemo(() => {
    return [...orders]
      .filter(order =>
        order.status === 'pending' ||
        order.status === 'preparing' ||
        order.status === 'confirmed'
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
  }, [orders]);

  // Configuration de la table
  const table = useReactTable({
    data: recentOrders,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);


  return (
    <motion.main
      className="flex-1 overflow-auto bg-gray-50 p-4 sm:p-6 lg:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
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
              }}
              onStatusChange={()=>{}}
              deliveryPersons={[]}
            />
      <AnimatePresence mode="wait">
        {activeSection === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {loading && <p className="text-gray-600">Chargement des données...</p>}
            {(error || ordersError) && <p className="text-red-600">{error || ordersError}</p>}

            {/* Cartes du tableau de bord */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardCards.map((card) => (
                <DashboardCard
                  key={card.id}
                  {...card}
                  onClick={
                    card.id === 'plats'
                      ? () => setIsDishesModalOpen(true)
                      : card.id === 'orders'
                      ? () => setIsOrdersModalOpen(true)
                      : undefined
                  }
                />
              ))}
            </div>

            {/* Table des commandes récentes */}
            <motion.div
              className="bg-white rounded-lg shadow-sm overflow-hidden"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.3 }}
            >
              <div className="px-6 py-4 border-b flex border-gray-200 flex justify-between items-center">
                <h3 className="text-xl font-bold">Commandes récentes  </h3>
                <button onClick={()=>setActiveSection('orders/management')} className='text-orange-500 cursor-pointer bg-white border border-orange-500 hover:bg-orange-500 hover:text-white font-bold py-2 px-4 rounded'>Voir toutes</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <div className="flex items-center">
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </div>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {table.getRowModel().rows.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                        {row.getVisibleCells().map((cell) => (
                          <td onClick={() => {
                            setIsDetailsModalOpen(true);
                            setSelectedOrder(cell.row.original);
                          }} key={cell.id} className="px-6 py-3 whitespace-nowrap text-sm">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {table.getRowModel().rows.length === 0 && (
                      <tr>
                        <td colSpan={columns.length} className="px-6 py-3 text-center text-sm text-gray-500">
                          Aucune commande récente
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
                <div className="flex items-center">
                  <span className="text-sm text-gray-700">
                    Affichage de <span className="font-medium">1</span> à{' '}
                    <span className="font-medium">{table.getRowModel().rows.length}</span> sur{' '}
                    <span className="font-medium">{recentOrders.length}</span> commandes
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    Précédent
                  </button>
                  <button
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    Suivant
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
        {activeSection === 'plats' && <DishManagement key="plats" />}
        {activeSection === 'restaurants' && <RestaurantManagement activeTab="general" key="restaurants" />}
        {activeSection === 'restaurants/general' && <RestaurantManagement activeTab="general" key="general" />}
        {activeSection === 'restaurants/hours' && <RestaurantManagement activeTab="hours" key="hours" />}
        {activeSection === 'orders/management' && <OrdersPage key="management" />}
         {activeSection === 'orders/general' && <AllOrdersPage key="general" />}
          {activeSection === 'profil' && <UserProfil key="profil" />}
        
      </AnimatePresence>

      {/* Modal pour les nouveaux plats */}
      <NewDishesModal
        isOpen={isDishesModalOpen}
        onClose={() => setIsDishesModalOpen(false)}
        dishes={newDishesThisWeek}
      />

      <PendingOrdersModalDash
         isOrdersModalOpen={isOrdersModalOpen}
          setIsOrdersModalOpen ={setIsOrdersModalOpen} 
          todayPendingOrders = {todayPendingOrders} 
          />
    </motion.main>
  );
};