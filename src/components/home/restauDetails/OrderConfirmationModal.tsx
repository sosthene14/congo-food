import { useState, useEffect } from "react";
import { Modal, Button, Radio, Input, Checkbox, Spin, Select } from "antd";
import { MapPin, User, Phone, Truck, Store, CreditCard, Package, Download, Mail } from "lucide-react";
import QRCode from "react-qr-code";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import 'leaflet/dist/leaflet.css';
import useOrders, { CartItem } from "../../../hooks/useOrder";
import useLocalStorage from "use-local-storage";
import domtoimage from "dom-to-image";
import { useCityStore } from "../../../store/useCitiesStore";
import { useRestaurantStore } from "../../../store/useRestaurantStore";
import { Order } from "../../../types/order";


interface SimplifiedCartItem {
  id: string;
  name: string;
  quantity: number;
  selectedPrice: number;
  imageUrl?: string;
}

interface Location {
  latitude: number;
  longitude: number;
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
  const [deliveryMode, setDeliveryMode] = useLocalStorage<"delivery" | "pickup" | null>("deliveryMode", null);
  const [createAccount, setCreateAccount] = useState<boolean>(false);
  const [deliveryLocation, setDeliveryLocation] = useState<Location | null>(null);
  const [phoneNumber, setPhoneNumber] = useLocalStorage<string>("phoneNumber", "");
  const [customerName, setCustomerName] = useLocalStorage<string>("customerName", "");
  const [address, setAddress] = useLocalStorage<string>("address", "");
  const [city, setCity] = useLocalStorage<string>("city", "");
  const [neighborhood, setNeighborhood] = useLocalStorage<string>("neighborhood", "");
  const [email, setEmail] = useLocalStorage<string>("email", "");
  const [locationLoading, setLocationLoading] = useState<boolean>(false);
  const [orderLoading, setOrderLoading] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [showMap, setShowMap] = useState<boolean>(false);
  const { createOrder } = useOrders();
  const { cities } = useCityStore();
  const { openDeliveryPrice } = useRestaurantStore();
  const trackingUrl = orderId ? `${window.location.origin}/order/track/${orderId}` : "";

  console.log('openDeliveryPrice:', openDeliveryPrice);
  // Calculate delivery fee based on openDeliveryPrice
  const deliveryFee = deliveryMode === "delivery" && city
  ? (() => {
      const deliveryInfo = openDeliveryPrice.find((item) => item.city.name === city);
      if (!deliveryInfo) return 0;
      // If district is null, use the city-wide price
      if (!deliveryInfo.district) return deliveryInfo.price;
      // If a specific district is selected, check if it matches
      return deliveryInfo.district.name === neighborhood ? deliveryInfo.price : 0;
    })()
  : 0;
  const totalPriceWithDelivery = totalPrice + deliveryFee;

  // City options derived from openDeliveryPrice (only cities with delivery)
   const cityOptions = openDeliveryPrice
    ? [...new Set(openDeliveryPrice.map((item) => item.city.name))].map((cityName) => ({
        value: cityName,
        label: cityName,
      }))
    : [];

  // Neighborhood options derived from selected city and openDeliveryPrice
 const neighborhoodOptions = city
  ? (() => {
      const deliveryInfo = openDeliveryPrice.filter((item) => item.city.name === city);
      const hasNullDistrict = deliveryInfo.some((item) => !item.district);
      if (hasNullDistrict) {
        return [
          {
            value: "CityWide",
            label: `${city} (City-wide, ${deliveryInfo.find((item) => !item.district)?.price || 0} XOF)`,
          },
        ];
      }
      // Filter districts that have delivery pricing
      const cityData = cities.find((c) => c.name === city);
      return cityData?.districts && cityData?.districts
        .filter((district) =>
          deliveryInfo.some((item) => item.district?.name === district.name)
        )
        .map((district) => ({
          value: district.name,
          label: `${district.name} (${
            deliveryInfo.find((item) => item.district?.name === district.name)?.price || 0
          } XOF)`,
        })) || [];
    })()
  : [];

  // Reset states when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep("options");
      setCreateAccount(false);
      setDeliveryLocation(null);
      setLocationLoading(false);
      setOrderLoading(false);
      setOrderId(null);
      setShowMap(false);
      setCity("");
      setNeighborhood("");
      setEmail("");
    }
  }, [isOpen]);

  const LocationMarker = () => {
    useMapEvents({
      click: (e) => {
        setDeliveryLocation({
          latitude: e.latlng.lat,
          longitude: e.latlng.lng,
        });
      },
    });
    return deliveryLocation ? (
      <Marker position={[deliveryLocation.latitude, deliveryLocation.longitude]} />
    ) : null;
  };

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

      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      setAddress(data.display_name || `${latitude}, ${longitude}`);
      if (data.address?.city) setCity(data.address.city);
      if (data.address?.suburb) setNeighborhood(data.address.suburb);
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

  const handleConfirmOrder = () => {
  if (!deliveryMode) {
    Modal.error({
      title: "Erreur",
      content: "Veuillez sélectionner un mode de réception.",
    });
    return;
  }
  if (!customerName || customerName.trim() === "") {
    Modal.error({
      title: "Erreur",
      content: "Veuillez saisir votre nom.",
    });
    return;
  }
  if (!phoneNumber || !/^\+?[1-9]\d{1,14}$/.test(phoneNumber)) {
    Modal.error({
      title: "Erreur",
      content: "Veuillez fournir un numéro de téléphone valide.",
    });
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Modal.error({
      title: "Erreur",
      content: "Veuillez fournir une adresse email valide pour recevoir les notifications.",
    });
    return;
  }
  if (deliveryMode === "delivery") {
    if (!address || address.trim() === "") {
      Modal.error({
        title: "Erreur",
        content: "Veuillez fournir une adresse de livraison.",
      });
      return;
    }
    if (!city || city.trim() === "") {
      Modal.error({
        title: "Erreur",
        content: "Veuillez sélectionner une ville.",
      });
      return;
    }
    // Only validate neighborhood if neighborhoodOptions does not exclusively contain "CityWide"
    if (
      neighborhoodOptions.length > 0 &&
      neighborhoodOptions[0].value !== "CityWide" &&
      (!neighborhood ||
        neighborhood.trim() === "" ||
        !cities
          .find((c) => c.name === city)
          ?.districts?.some((d) => d.name === neighborhood))
    ) {
      Modal.error({
        title: "Erreur",
        content: "Veuillez sélectionner un quartier valide.",
      });
      return;
    }
  }
  setStep("confirmation");
};

  const handleBackToOptions = () => {
    setStep("options");
  };

  const handleFinalConfirm = async () => {
    setOrderLoading(true);
    try {
      const simplifiedCart: SimplifiedCartItem[] = cart.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        name: item.name,
        selectedPrice: item.price,
        imageUrl: item.imageUrl,
      }));

      const orderData = {
        cart: simplifiedCart,
        deliveryMode: deliveryMode!,
        totalPrice: totalPriceWithDelivery,
        deliveryFee: deliveryMode === "delivery" ? deliveryFee : undefined,
        restaurantId: cart[0]?.restaurantId || "",
        paymentMethod: "cash",
        createAccount,
        status: "pending",
        deliveryLocation: deliveryMode === "delivery" ? deliveryLocation as Location : undefined,
        phoneNumber,
        customerName,
        address: deliveryMode === "delivery" ? address : undefined,
        city: deliveryMode === "delivery" ? city : undefined,
        neighborhood:
          deliveryMode === "delivery" && neighborhood !== "CityWide" ? neighborhood : undefined,
        email,
      } ;

      if (!orderData.restaurantId) {
        Modal.error({
          title: "Erreur",
          content: "L'identifiant du restaurant est requis.",
        });
        setOrderLoading(false);
        return;
      }

      const response = await createOrder(orderData as unknown as Order);
      if (response) {
        setOrderId(response.orderId);
        setStep("tracking");
        clearCart();
      }

      if (createAccount) {
        console.log("Trigger account creation for order:", response.id);
      }
    } catch (error: any) {
      console.error("Error saving order:", error);
      Modal.error({
        title: "Erreur",
        content: error.response?.data?.message || "Erreur lors de l'enregistrement de la commande. Veuillez réessayer.",
      });
    } finally {
      setOrderLoading(false);
    }
  };

  const handleDownloadQRCode = async () => {
    if (!trackingUrl) {
      Modal.error({
        title: "Erreur",
        content: "Aucun QR code disponible pour le téléchargement.",
      });
      return;
    }

    const qrContainer = document.getElementById("qr-code-container");
    if (!qrContainer) {
      Modal.error({
        title: "Erreur",
        content: "Impossible de trouver le QR code pour le téléchargement.",
      });
      return;
    }

    try {
      const dataUrl = await domtoimage.toPng(qrContainer, {
        quality: 0.95,
        bgcolor: '#ffffff',
      });

      const downloadLink = document.createElement("a");
      downloadLink.href = dataUrl;
      downloadLink.download = `QRCode_CongoFood_Commande_${orderId}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (error) {
      console.error("Error downloading QR code:", error);
      Modal.error({
        title: "Erreur",
        content: "Erreur lors du téléchargement du QR code. Veuillez réessayer.",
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
      width={800}
      className="rounded-lg"
    >
      {step === "options" && (
        <div className="space-y-6 p-4">
          <div className="border-b border-gray-200 pb-4">
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Mode de réception <span className="text-red-500">*</span>
            </label>
            <Radio.Group
              onChange={(e) => {
                setDeliveryMode(e.target.value);
                Modal.info({
                  title: `${e.target.value === "delivery" ? "Livraison" : "À emporter"} sélectionnée`,
                  content: "Veuillez saisir votre nom, numéro de téléphone, email et adresse.",
                });
              }}
              value={deliveryMode}
              className="flex gap-4"
            >
              <Radio value="delivery" className="flex items-center">
                <Truck className="w-4 h-4 text-orange-500" /> Livraison
              </Radio>
              <Radio value="pickup" className="flex items-center">
                <Store className="w-4 h-4 text-orange-500" /> À emporter
              </Radio>
            </Radio.Group>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Votre nom <span className="text-red-500">*</span>
            </label>
            <Input
              prefix={<User className="w-4 h-4 text-orange-500" />}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Votre nom complet"
              className="rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Numéro de téléphone <span className="text-red-500">*</span>
            </label>
            <Input
              prefix={<Phone className="w-4 h-4 text-orange-500" />}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+242123456789"
              className="rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Adresse email <span className="text-red-500">*</span>
            </label>
            <Input
              prefix={<Mail className="w-4 h-4 text-orange-500" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              className="rounded-md"
            />
            <p className="text-xs text-gray-500 mt-1">
              Veuillez saisir une adresse email valide pour recevoir les notifications concernant l'avancement de votre commande.
            </p>
          </div>

          {deliveryMode === "delivery" && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Ville <span className="text-red-500">*</span>
                </label>
                <Select
                  value={city}
                  onChange={(value) => {
                    setCity(value);
                    setNeighborhood(""); // Reset neighborhood when city changes
                  }}
                  placeholder="Sélectionnez une ville"
                  className="w-full rounded-md"
                  options={cityOptions}
                  disabled={cityOptions.length === 0}
                />
                {cityOptions.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">Aucune ville disponible pour la livraison.</p>
                )}
              </div>
              {neighborhoodOptions.length > 0 && neighborhoodOptions[0].value !== "CityWide" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Quartier <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={neighborhood}
                    onChange={(value) => setNeighborhood(value)}
                    placeholder="Sélectionnez un quartier"
                    className="w-full rounded-md"
                    options={neighborhoodOptions}
                    disabled={!city || neighborhoodOptions.length === 0}
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Adresse de livraison <span className="text-red-500">*</span>
                </label>
                <Input
                  prefix={<MapPin className="w-4 h-4 text-orange-500" />}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Entrez votre adresse (ex. 123 Avenue Principale)"
                  className="rounded-md"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Les coordonnées géographiques sont facultatives mais permettent une localisation plus précise.
                </p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Position de livraison (optionnelle)</label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={
                      deliveryLocation
                        ? `${deliveryLocation.latitude.toFixed(6)}, ${deliveryLocation.longitude.toFixed(6)}`
                        : ""
                    }
                    disabled
                    placeholder="Latitude, Longitude"
                    className="rounded-md"
                  />
                  <Button
                    className="orange-btn"
                    onClick={handleGetLocation}
                    disabled={locationLoading}
                    type="primary"
                    loading={locationLoading}
                  >
                    Localiser
                  </Button>
                </div>
                {deliveryLocation && (
                  <div style={{ height: "300px", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
                    <MapContainer
                      center={[deliveryLocation.latitude, deliveryLocation.longitude]}
                      zoom={13}
                      style={{ height: "100%", width: "100%", borderRadius: "8px" }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      />
                      <LocationMarker />
                    </MapContainer>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">Cliquez sur la carte pour sélectionner dynamiquement votre position.</p>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Mode de paiement</label>
            <Input
              prefix={<CreditCard className="w-4 h-4 text-orange-500" />}
              value="Paiement en espèces à la réception"
              disabled
              className="rounded-md"
            />
          </div>
          {deliveryMode !== "delivery" && (
            <Checkbox
              checked={createAccount}
              onChange={(e) => setCreateAccount(e.target.checked)}
              className="text-gray-700"
            >
              Créer un compte pour suivre mes commandes
            </Checkbox>
          )}
          <Button
            className="orange-btn"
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
        <Spin spinning={orderLoading}>
          <div className="space-y-6 p-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Package className="w-5 h-5 text-orange-500 mr-2" /> Récapitulatif de la commande
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Truck className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Mode de réception:</span>
                  <span>{deliveryMode === "delivery" ? "Livraison" : "À emporter"}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Nom:</span>
                  <span>{customerName}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Phone className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Numéro de téléphone:</span>
                  <span>{phoneNumber}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Mail className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Email:</span>
                  <span>{email}</span>
                </div>
                {deliveryMode === "delivery" && (
                  <>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      <span className="font-medium">Ville:</span>
                      <span>{city}</span>
                    </div>
                    {neighborhood && neighborhood !== "CityWide" && (
                      <div className="flex items-center space-x-2 text-gray-700">
                        <MapPin className="w-4 h-4 text-orange-500" />
                        <span className="font-medium">Quartier:</span>
                        <span>{neighborhood}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      <span className="font-medium">Adresse de livraison:</span>
                      <span>{address}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Truck className="w-4 h-4 text-orange-500" />
                      <span className="font-medium">Frais de livraison:</span>
                      <span>{deliveryFee.toFixed(2)} XOF</span>
                    </div>
                  </>
                )}
                {deliveryMode === "delivery" && deliveryLocation && (
                  <div className="flex items-center space-x-2 text-gray-700">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    <span className="font-medium">Position de livraison:</span>
                    <span>{deliveryLocation.latitude.toFixed(6)}, {deliveryLocation.longitude.toFixed(6)}</span>
                    <Button
                      type="link"
                      onClick={() => setShowMap(true)}
                      className="text-orange-500 hover:text-orange-600 p-0"
                    >
                      Voir sur la carte
                    </Button>
                  </div>
                )}
                <div className="flex items-center space-x-2 text-gray-700">
                  <CreditCard className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Paiement:</span>
                  <span>En espèces</span>
                </div>
                {createAccount && (
                  <div className="text-sm text-gray-600">
                    Un compte sera créé pour suivre vos commandes.
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Package className="w-5 h-5 text-orange-500 mr-2" /> Articles commandés
              </h3>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-12 h-12 rounded-md object-cover border border-gray-200"
                        />
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500">Quantité: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-semibold text-orange-600">
                      {(item.price * item.quantity).toFixed(2)} XOF
                    </p>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-lg font-semibold text-gray-800">Sous-total</span>
                  <span className="text-lg font-semibold text-orange-600">{totalPrice.toFixed(2)} XOF</span>
                </div>
                {deliveryMode === "delivery" && (
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-800">Frais de livraison</span>
                    <span className="text-lg font-semibold text-orange-600">{deliveryFee.toFixed(2)} XOF</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-lg font-semibold text-gray-800">Total</span>
                  <span className="text-lg font-bold text-orange-600">{totalPriceWithDelivery.toFixed(2)} XOF</span>
                </div>
              </div>
            </div>

            {showMap && deliveryMode === "delivery" && deliveryLocation && (
              <div className="mt-4">
                <div style={{ height: "200px", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
                  <MapContainer
                    center={[deliveryLocation.latitude, deliveryLocation.longitude]}
                    zoom={15}
                    style={{ height: "100%", width: "100%", borderRadius: "8px" }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={[deliveryLocation.latitude, deliveryLocation.longitude]} />
                  </MapContainer>
                </div>
                <Button
                  type="link"
                  onClick={() => setShowMap(false)}
                  className="text-orange-500 hover:text-orange-600 mt-2"
                >
                  Masquer la carte
                </Button>
              </div>
            )}

            <div className="flex space-x-4">
              <Button
                className="orange-btn"
                type="primary"
                block
                onClick={handleFinalConfirm}
              >
                Confirmer la commande
              </Button>
              <Button
                className="orange-btn"
                type="default"
                block
                onClick={handleBackToOptions}
                disabled={orderLoading}
              >
                Modifier les informations
              </Button>
              <Button
                className="orange-btn"
                type="default"
                block
                onClick={() => {
                  clearCart();
                  onClose();
                }}
                disabled={orderLoading}
              >
                Annuler la commande
              </Button>
            </div>
          </div>
        </Spin>
      )}

      {step === "tracking" && (
        <div className="space-y-6 text-center p-4">
          <div id="qr-code-container" className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border-2 border-orange-200 shadow-lg">
            <div className="mb-4">
              <div className="flex items-center justify-center mb-2">
                <Package className="w-8 h-8 text-orange-600 mr-2" />
                <h2 className="text-2xl font-bold text-orange-600">CongoFood</h2>
              </div>
              <div className="h-1 bg-gradient-to-r from-orange-400 to-orange-600 rounded-full mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">QR Code de Suivi</h3>
              <p className="text-sm text-gray-600">Commande #{orderId}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-inner mb-4 inline-block">
              <QRCode
                value={trackingUrl}
                size={160}
                id="qr-code"
                fgColor="#EA580C"
                bgColor="#FFFFFF"
              />
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-2">
                Scannez ce code pour suivre votre commande
              </p>
              <div className="flex items-center justify-center text-xs text-orange-600">
                <span className="font-medium">{new Date().toLocaleDateString('fr-FR')}</span>
                <span className="mx-2">•</span>
                <span className="font-medium">{deliveryMode === "delivery" ? "Livraison" : "À emporter"}</span>
              </div>
            </div>
          </div>
          <p className="text-lg font-semibold text-gray-800">
            Votre commande #{orderId} a été enregistrée avec succès !
          </p>
          <div className="flex flex-col items-center space-y-3">
            <Button
              type="primary"
              icon={<Download className="w-4 h-4" />}
              onClick={handleDownloadQRCode}
              className="orange-btn flex items-center space-x-2 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
            >
              <span>Télécharger le QR Code</span>
            </Button>
            <p className="text-sm text-gray-700 max-w-md mx-auto">
              Scannez le QR code avec votre téléphone ou{" "}
              <a
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-500 hover:text-orange-600 underline font-medium"
              >
                cliquez ici
              </a>{" "}
              pour suivre votre commande en temps réel.
            </p>
          </div>
          {createAccount && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-sm text-blue-700 font-medium">
                📧 Un email vous a été envoyé pour finaliser la création de votre compte et accéder à l'historique de vos commandes.
              </p>
            </div>
          )}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-w-md mx-auto">
            <h4 className="font-semibold text-gray-800 mb-2">Prochaines étapes :</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-orange-400 rounded-full mr-2"></span>
                Votre commande est en cours de traitement
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span>
                Vous recevrez une notification par email quand elle sera prête
              </li>
              {deliveryMode === "delivery" && (
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span>
                  Le livreur vous contactera avant la livraison
                </li>
              )}
            </ul>
          </div>
          <Button
            className="orange-btn"
            type="primary"
            block
            onClick={onClose}
            size="large"
          >
            Fermer
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default OrderConfirmationModal;