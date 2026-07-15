 import { message } from 'antd';
import { Package, MapPin, Phone, Clock, CreditCard, Truck, Store, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useOrders from '../../hooks/useOrder';
import { Order } from '../../types/order';
import {  LoadingState, NotFoundState } from './OrderLoading';
import toast from 'react-hot-toast';
 
export const OrderDetails = () => {
  const [copied, setCopied] = useState<boolean>(false);
  const [orderDetails, setOrderDetails] = useState<Order|null>(null)
  const {getOrder,loading} = useOrders()

  const {id} = useParams();

useEffect(() => {
  const fetchOrder = async () => {
    if (id) {
      try {
        const res = await getOrder(id);
        if (!res) {
          message.error("Commande non trouvée");
          return;
        }
        setOrderDetails(res as unknown as Order);
      } catch (err) {
        console.error("Erreur lors de la récupération de la commande :", err);
      }
    }
  };

  fetchOrder();
}, [id]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'preparing':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'ready':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'delivered':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const handleRetry = () => {
    window.location.reload();
  }

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmée';
      case 'preparing':
        return 'En préparation';
      case 'ready':
        return 'Prête';
      case 'delivered':
        return 'Livrée';
      default:
        return status;
    }
  };
  if (loading) {
    return <LoadingState />;
  }

  else if (!orderDetails) {
    return <NotFoundState onRetry={handleRetry} />;
  }

  
  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(orderDetails.orderId).then(() => {
      setCopied(true);
      toast.success('ID de commande copié avec succès !');
      setTimeout(() => setCopied(false), 2000); // Réinitialiser après 2 secondes
    }).catch((err) => {
      console.error('Erreur lors de la copie :', err);
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-orange-500 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Package className="w-6 h-6" />
              <div>
                <h2 className="text-lg font-bold">Commande</h2>
                <div className="flex items-center space-x-2">
                  <p className="text-orange-100 text-sm">{orderDetails.orderId}</p>
                  <button
                    onClick={handleCopyOrderId}
                    className="text-orange-100 cursor-pointer hover:text-orange-200 focus:outline-none"
                    title={copied ? "Copié !" : "Copier l'ID"}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {copied && (
                    <span className="text-xs text-orange-100">Copié !</span>
                  )}
                </div>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getStatusColor(orderDetails.status)}`}>
              {getStatusText(orderDetails.status)}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Informations client</h3>
          <div className="space-y-2">
            {orderDetails.customerName && (
              <div className="flex items-center space-x-2 text-gray-600">
                <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                <span className="font-medium">{orderDetails.customerName}</span>
              </div>
            )}
            {orderDetails.phoneNumber && (
              <div className="flex items-center space-x-3 text-gray-600">
                <Phone className="w-4 h-4 text-orange-500" />
                <span>{orderDetails.phoneNumber}</span>
              </div>
            )}
            {orderDetails.address && (
              <div className="flex items-start space-x-3 text-gray-600">
                <MapPin className="w-4 h-4 text-orange-500 mt-0.5" />
                <span className="flex-1">{orderDetails.address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Delivery Info */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {orderDetails.deliveryMode === 'delivery' ? (
                <Truck className="w-5 h-5 text-orange-500" />
              ) : (
                <Store className="w-5 h-5 text-orange-500" />
              )}
              <div>
                <p className="font-medium text-gray-800">
                  {orderDetails.deliveryMode === 'delivery' ? 'Livraison' : 'À emporter'}
                </p>
                <p className="text-sm text-gray-500">
                  Commande passée le {formatDate(orderDetails.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-gray-600 capitalize">{orderDetails.paymentMethod}</span>
            </div>
          </div>
        </div>

        {/* Cart Items */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Articles commandés</h3>
          <div className="space-y-3">
            {orderDetails.cart.map((item, _index) => (
              <div key={item.id} className="flex items-center space-x-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover border-2 border-orange-100"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="text-sm text-gray-500">Quantité: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-orange-600">
                    {(item.selectedPrice * item.quantity).toFixed(2)} CFA
                  </p>
               
                   
                  <p className="text-xs text-gray-500">
                    {item.selectedPrice} CFA × {item.quantity}
                  </p>
                     {
                ( item.selectedPrice * item.quantity) -( item.selectedPrice) === 0 ? null : <p className="text-xs text-gray-500">
                    Livraison {(orderDetails.totalPrice) -( item.selectedPrice * item.quantity)} CFA
                  </p>
                  }
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="px-6 py-4 bg-orange-50">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-800">Total</span>
            <span className="text-xl font-bold text-orange-600">
              {orderDetails.totalPrice.toFixed(2)} CFA
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-center space-x-2 text-gray-500 text-sm">
            <Clock className="w-4 h-4" />
            <span>Dernière mise à jour: {formatDate(orderDetails.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}