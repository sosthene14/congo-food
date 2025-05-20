
import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { Minus, Plus, X } from 'lucide-react';
import { Order, OrderItem } from '../../../types/order';
import { useDishStore } from '../../../store/useDishStore';
import useAuthStore from '../../../store/authStore';

interface IEditModal {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
}

export const EditOrderModal = ({ isOpen, onClose, order }: IEditModal) => {
  const [customerName, setCustomerName] = useState(order?.clientId || '');
  const [items, setItems] = useState<OrderItem[]>(order?.items || []);
  const [reason, setReason] = useState(''); // New state for modification reason
  const { dishes: menuDishes } = useDishStore();
  const { user } = useAuthStore(); // Get current user for modifiedBy

  useEffect(() => {
    if (order) {
      setCustomerName("order.clientId");
      setItems(order.cart);
      setReason(''); // Reset reason on order change
    }
  }, [order]);

  const handleAddDish = (dishId: string) => {
    const dish = menuDishes.find((d) => d.id === dishId);
    if (!dish) return;

    const existingItem = items.find((item) => item.dishId === dishId);
    const customizationCost = existingItem?.customizations?.reduce(
      (sum, c) => sum + (c.price || 0),
      0
    ) || 0;

    if (existingItem) {
      setItems(
        items.map((item) =>
          item.dishId === dishId
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * (item.price + customizationCost),
              }
            : item
        )
      );
    } else {
      const newItem: OrderItem = {
        dishId,
        quantity: 1,
        price: dish.price,
        customizations: [], // Initialize empty; update via UI if needed
        subtotal: dish.price,
      };
      setItems([...items, newItem]);
    }
  };

  const handleRemoveDish = (dishId: string) => {
    const existingItem = items.find((item) => item.dishId === dishId);
    const customizationCost = existingItem?.customizations?.reduce(
      (sum, c) => sum + (c.price || 0),
      0
    ) || 0;

    setItems(
      items
        .map((item) =>
          item.dishId === dishId
            ? {
                ...item,
                quantity: item.quantity - 1,
                subtotal: (item.quantity - 1) * (item.price + customizationCost),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim() && items.length > 0 && reason.trim()) {
      const modificationEntry = {
        modifiedAt: new Date(),
        modifiedBy: user?.id || 'admin',
        previousItems: JSON.parse(JSON.stringify(order.items)), 
        reason: reason.trim(),
      };

    //   updateOrder(order.id, {
    //     ...order,
    //     clientId: customerName,
    //     items,
    //     total: calculateTotal(),
    //     modificationHistory: [...(order?.modificationHistory || []), modificationEntry] as IModification[],
    //   });
      onClose();
    }
  };

  if (!order) return null

  return (
    <Modal
      title={
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">
            Modifier la commande #{order.id}
          </h2>
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={600}
      centered
      closeIcon={<X size={20} className="text-gray-500 hover:text-gray-700" />}
    >
      <form onSubmit={handleSubmit} className="p-6">
        <div className="space-y-6">
          <div>
            <label
              htmlFor="customerName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nom du client
            </label>
            <input
              type="text"
              id="customerName"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="ex. Jean Dupont"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-gray-700">Plats commandés</h3>
              <span className="text-sm text-gray-500">
                Total: {calculateTotal().toFixed(2)} XOF
              </span>
            </div>
            <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-md divide-y divide-gray-200">
              {items.map((item) => {
                const dish = menuDishes.find((d) => d.id === item.dishId);
                if (!dish) return null;

                return (
                  <div key={item.dishId} className="p-3 flex items-center">
                    <div className="mr-3 w-12 h-12 rounded-md bg-gray-200 overflow-hidden flex-shrink-0">
                      {dish.imageUrl && (
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="text-sm font-medium text-gray-900">{dish.name}</p>
                        <p className="text-sm font-medium text-gray-500">
                          {item?.subtotal?.toFixed(2)} XOF
                        </p>
                      </div>
                      {dish.description && (
                        <p className="mt-1 text-xs text-gray-500 line-clamp-1">
                          {dish.description}
                        </p>
                      )}
                      {item?.customizations && item?.customizations?.length > 0 && (
                        <p className="mt-1 text-xs text-gray-500 line-clamp-1">
                          Personnalisations:{' '}
                          {item?.customizations?.map((c) => c.option).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="ml-4 flex items-center">
                      <button
                        type="button"
                        className={`p-1 rounded-full text-gray-400 hover:text-red-600 focus:outline-none ${
                          item.quantity === 0 ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        onClick={() => handleRemoveDish(item.dishId)}
                        disabled={item.quantity === 0}
                      >
                        <Minus size={18} />
                      </button>
                      <span className="mx-2 w-8 text-center text-gray-700">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="p-1 rounded-full text-gray-400 hover:text-red-600 focus:outline-none"
                        onClick={() => handleAddDish(item.dishId)}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="reason"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Raison de la modification
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="ex. Client a changé d'avis sur les plats"
              rows={3}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button
            type="button"
            className="inline-flex justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            onClick={onClose}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="inline-flex justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!customerName.trim() || items.length === 0 || !reason.trim()}
          >
            Mettre à jour
          </button>
        </div>
      </form>
    </Modal>
  );
};
