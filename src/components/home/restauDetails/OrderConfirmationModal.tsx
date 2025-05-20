import { useState } from "react";
import { Modal, Button, Radio, Input, Checkbox, Spin } from "antd";
import QRCode from "react-qr-code";
import useOrders from "../../../hooks/useOrder";

// Interfaces
interface CartItem {
  id: string;
  name: string;
  description: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhoneNumber: string;
  preparationTime: number;
  ingredients: string[];
  restaurantRatingCount: number;
  price?: number;
  multiPrice: { price: number; description?: string }[];
  imageUrl?: string;
  categoryId: string;
  categoryName: string;
  customizationOptions: {
    id: string;
    name: string;
    isRequired: boolean;
    options: { id: string; name: string; price?: number }[];
  }[];
  averageRating: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  isAvailable: boolean;
  certifications: string[];
  quantity: number;
  customizations: { [key: string]: string };
  selectedPrice: number;
}

interface SimplifiedCartItem {
  id: string;
  quantity: number;
  selectedPrice: number;
  imageUrl?: string;
  restaurantId: string;
}

interface Location {
  latitude: number;
  longitude: number;
}

interface Order {
  cart: SimplifiedCartItem[];
  deliveryMode: "delivery" | "pickup";
  totalPrice: number;
  paymentMethod: "cash";
  createAccount: boolean;
  status: "pending" | "confirmed" | "preparing" | "delivered" | "cancelled";
  deliveryLocation?: Location;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  totalPrice: number;
  clearCart: () => void;
}

const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  onClose,
  cart,
  totalPrice,
  clearCart,
}) => {
  const [step, setStep] = useState<"options" | "confirmation" | "tracking">("options");
  const [deliveryMode, setDeliveryMode] = useState<"delivery" | "pickup" | null>(null);
  const [createAccount, setCreateAccount] = useState<boolean>(false);
  const [deliveryLocation, setDeliveryLocation] = useState<Location | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [locationLoading, setLocationLoading] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const { createOrder } = useOrders();
  const trackingUrl = orderId ? `https://example.com/track/${orderId}` : "";

  // Get current location (latitude and longitude)
  const handleGetLocation = async () => {
    if (!navigator.geolocation) {
      Modal.error({
        title: "Erreur",
        content: "La géolocalisation n'est pas prise en charge par votre navigateur.",
      });
      return;
    }

    setLocationLoading(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const { latitude, longitude } = position.coords;
      setDeliveryLocation({ latitude, longitude });

      // Optional: Confirm address with OpenStreetMap Nominatim
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      Modal.info({
        title: "Position confirmée",
        content: `Votre position: ${data.display_name || `${latitude}, ${longitude}`}`,
      });
    } catch (error) {
      console.error("Error getting location:", error);
      Modal.error({
        title: "Erreur",
        content: "Impossible de récupérer votre position. Veuillez réessayer.",
      });
    } finally {
      setLocationLoading(false);
    }
  };

  // Validate inputs and move to confirmation
  const handleConfirmOrder = () => {
    if (!deliveryMode) {
      Modal.error({
        title: "Erreur",
        content: "Veuillez sélectionner un mode de réception.",
      });
      return;
    }
    if (deliveryMode === "delivery" && (!deliveryLocation || !phoneNumber)) {
      Modal.error({
        title: "Erreur",
        content: "Veuillez fournir une position de livraison et un numéro de téléphone.",
      });
      return;
    }
    if (deliveryMode === "delivery" && !/^\+?[1-9]\d{1,14}$/.test(phoneNumber)) {
      Modal.error({
        title: "Erreur",
        content: "Veuillez fournir un numéro de téléphone valide.",
      });
      return;
    }
    setStep("confirmation");
  };

  // Finalize order and send to backend
  const handleFinalConfirm = async () => {
    try {
      // Simplify cart data to include only required fields
      const simplifiedCart: SimplifiedCartItem[] = cart.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        selectedPrice: item.selectedPrice,
        imageUrl: item.imageUrl
            }));

      const now = new Date();
      const orderData: Order = {
        cart: simplifiedCart,
        deliveryMode: deliveryMode!,
        totalPrice,
        restaurantId:cart[0].restaurantId,
        paymentMethod: "cash",
        createAccount,
        status: "pending",
        deliveryLocation: deliveryMode === "delivery" ? deliveryLocation : undefined,
        phoneNumber: deliveryMode === "delivery" ? phoneNumber : undefined
      };
console.log(orderData)
      // Save to backend
      const response = await createOrder(orderData);
      setOrderId(response._id);
      console.log("Order saved with ID:", response._id, "Data:", orderData); // Log order data

      setStep("tracking");
      clearCart();

      // If createAccount is true, trigger account creation logic (placeholder)
      if (createAccount) {
        console.log("Trigger account creation for order:", response._id);
        // Add actual account creation logic here
      }
    } catch (error: any) {
      console.error("Error saving order:", error);
      Modal.error({
        title: "Erreur",
        content: "Erreur lors de l'enregistrement de la commande. Veuillez réessayer.",
      });
    }
  };

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={null}
      title={step === "options" ? "Finaliser la commande" : step === "confirmation" ? "Confirmation de la commande" : "Commande confirmée"}
      centered
      width={400}
    >
      {step === "options" && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mode de réception</label>
            <Radio.Group
              onChange={(e) => setDeliveryMode(e.target.value)}
              value={deliveryMode}
              className="flex gap-4"
            >
              <Radio value="delivery">Livraison</Radio>
              <Radio value="pickup">À emporter</Radio>
            </Radio.Group>
          </div>

          {deliveryMode === "delivery" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Position de livraison
                </label>
                <div className="flex gap-2">
                  <Input
                    value={
                      deliveryLocation
                        ? `${deliveryLocation.latitude}, ${deliveryLocation.longitude}`
                        : ""
                    }
                    disabled
                    placeholder="Latitude, Longitude"
                  />
                  <Button
                    className={"orange-btn"}
                    onClick={handleGetLocation}
                    disabled={locationLoading}
                    type="primary"
                    loading={locationLoading}
                  >
                    Localiser
                  </Button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro de téléphone
                </label>
                <Input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+221773101160"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode de paiement
            </label>
            <Input value="Paiement en espèces à la réception" disabled />
          </div>
          <Checkbox
            checked={createAccount}
            onChange={(e) => setCreateAccount(e.target.checked)}
          >
            Créer un compte pour suivre mes commandes
          </Checkbox>
          <Button
            className='orange-btn'
            type="primary"
            block
            onClick={handleConfirmOrder}
            disabled={!deliveryMode}
          >
            Confirmer
          </Button>
        </div>
      )}

      {step === "confirmation" && (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-700">
              Mode de réception:{" "}
              <span className="font-medium">
                {deliveryMode === "delivery" ? "Livraison" : "À emporter"}
              </span>
            </p>
            {deliveryMode === "delivery" && deliveryLocation && (
              <>
                <p className="text-sm text-gray-700">
                  Position de livraison:{" "}
                  <span className="font-medium">
                    {deliveryLocation.latitude}, {deliveryLocation.longitude}
                  </span>
                </p>
                <p className="text-sm text-gray-700">
                  Numéro de téléphone: <span className="font-medium">{phoneNumber}</span>
                </p>
              </>
            )}
            <p className="text-sm text-gray-700">
              Paiement: <span className="font-medium">En espèces</span>
            </p>
            <p className="text-sm text-gray-700">
              Total: <span className="font-medium">{totalPrice.toFixed(2)} XAF</span>
            </p>
            {createAccount && (
              <p className="text-sm text-gray-700">
                Un compte sera créé pour suivre vos commandes
              </p>
            )}
          </div>
          <Button
            className="orange-btn"
            type="primary"
            block
            onClick={handleFinalConfirm}
          >
            Confirmer la commande
          </Button>
        </div>
      )}

      {step === "tracking" && (
        <div className="space-y-4 text-center">
          <p className="text-sm text-gray-700">Votre commande #{orderId} a été enregistrée !</p>
          <div className="flex justify-center">
            <QRCode value={trackingUrl} size={128} />
          </div>
          <p className="text-sm text-gray-700">
            Scannez le QR code ou{" "}
            <a
              href={trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              cliquez ici
            </a>{" "}
            pour suivre votre commande.
          </p>
          {createAccount && (
            <p className="text-sm text-gray-700">
              Un email vous a été envoyé pour finaliser la création de votre compte.
            </p>
          )}
          <Button
            className="orange-btn"
            type="primary"
            block
            onClick={onClose}
          >
            Fermer
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default OrderConfirmationModal;