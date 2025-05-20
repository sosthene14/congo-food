import { ShoppingCart, Minus, Plus, X } from "lucide-react";
import { useState } from "react";
import { CartItem } from "./RestaurantsDetails";
import OrderConfirmationModal from "./OrderConfirmationModal";
import { Modal } from "antd";

interface CartProps {
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const Cart = ({ cart, setCart, isCartOpen, setIsCartOpen }: CartProps) => {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateCartItemQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(index);
      return;
    }
    const newCart = [...cart];
    newCart[index].quantity = quantity;
    setCart(newCart);
  };

  const getTotalPrice = (): number => {
    return cart.reduce((total, item) => {
      let itemPrice = item?.selectedPrice ?? item?.multiPrice?.[0]?.price ?? item?.price ?? 0;

      if (item?.customizations) {
        Object.keys(item.customizations).forEach((optionId) => {
          const customOption = item?.customizationOptions?.find((opt) => opt?.id === optionId);
          if (customOption) {
            const selectedChoice = customOption.options?.find(
              (choice) => choice?.id === item.customizations[optionId]
            );
            if (selectedChoice?.price) {
              itemPrice += selectedChoice.price;
            }
          }
        });
      }

      return total + itemPrice * item.quantity;
    }, 0);
  };

  const renderCartContent = () => {
    if (!cart?.length) {
      return (
        <div className="text-center py-8">
          <ShoppingCart className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Votre panier est vide</p>
        </div>
      );
    }

    return (
      <div>
        <div className="space-y-4 max-h-[calc(80vh-220px)] overflow-y-auto pb-4">
          {cart.map((item, index) => (
            <div key={index} className="flex gap-3 pb-4 border-b border-gray-100">
              <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                <img
                  src={item?.imageUrl ?? "/api/placeholder/100/100"}
                  alt={item?.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">{item?.name}</h4>
                {item?.customizations && Object.keys(item.customizations).length > 0 && (
                  <div className="mt-1 text-xs text-gray-500">
                    {Object.keys(item.customizations).map((optionId) => {
                      const customOption = item?.customizationOptions?.find((opt) => opt?.id === optionId);
                      if (!customOption) return null;
                      const selectedChoice = customOption.options?.find(
                        (choice) => choice?.id === item.customizations[optionId]
                      );
                      if (!selectedChoice) return null;
                      return (
                        <div key={optionId}>
                          {customOption.name}: {selectedChoice.name}
                          {selectedChoice.price ? ` (+${selectedChoice.price.toFixed(2)}XAF)` : ""}
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center border border-gray-300 rounded-md">
                    <button
                      className="px-2 py-1 text-gray-500 hover:bg-gray-100"
                      onClick={() => updateCartItemQuantity(index, item.quantity - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2 text-sm">{item?.quantity}</span>
                    <button
                      className="px-2 py-1 text-gray-500 hover:bg-gray-100"
                      onClick={() => updateCartItemQuantity(index, item.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="font-medium">
                    {((item?.selectedPrice ?? item?.multiPrice?.[0]?.price ?? item?.price ?? 0) * item.quantity).toFixed(2)}XAF
                  </span>
                </div>
              </div>
              <button
                className="text-gray-400 hover:text-red-500"
                onClick={() => removeFromCart(index)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Sous-total</span>
            <span>{getTotalPrice().toFixed(2)}XAF</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Frais de livraison</span>
            <span>2.99€</span>
          </div>
          <div className="flex justify-between font-bold pt-2 border-t border-gray-200">
            <span>Total</span>
            <span>{(getTotalPrice() + 2.99).toFixed(2)}XAF</span>
          </div>
        </div>
        <button
          onClick={() => setIsOrderModalOpen(true)}
          disabled={!cart.length}
          className="w-full cursor-pointer mt-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-md font-medium transition disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Passer la commande
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          En passant votre commande, vous acceptez nos conditions générales de vente
        </p>
      </div>
    );
  };

  return (
    <div>
      {/* Mobile cart button */}
      <div className="xl:hidden fixed bottom-6 right-6 z-50">
        <button
          className="flex items-center justify-center bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition"
          onClick={() => setIsCartOpen(true)}
        >
          <ShoppingCart className="h-6 w-6" />
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
              {cart.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {/* Mobile cart drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 shadow-md bg-black/50 bg-opacity-50 z-50 xl:hidden">
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold">Votre panier</h2>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="absolute top-6 right-6"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">{renderCartContent()}</div>
          </div>
        </div>
      )}

      {/* Desktop cart */}
      <div className="hidden xl:block w-96 bg-white border-l border-gray-200 h-screen overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold">Votre panier</h2>
        </div>
        <div className="p-6 flex-1 overflow-y-auto">{renderCartContent()}</div>
      </div>


   <OrderConfirmationModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        cart={cart}
        totalPrice={getTotalPrice() + 2.99}
        clearCart={() => setCart([])}
      />
   
    </div>
  );
};

export default Cart;