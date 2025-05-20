import { useState, useRef, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "/node_modules/leaflet/dist/images/marker-icon-2x.png",
  iconUrl: "/node_modules/leaflet/dist/images/marker-icon.png",
  shadowUrl: "/node_modules/leaflet/dist/images/marker-shadow.png",
});

interface MapViewProps {
  position: { lat: number; lng: number };
  onPositionChange: (lat: number, lng: number) => void;
}

export default function MapView({ position, onPositionChange }: MapViewProps) {
  const [editMode, setEditMode] = useState(false);
  const [tempPosition, setTempPosition] = useState(position);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const markerRef = useRef<L.Marker | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Reset temp position when the main position changes
  useEffect(() => {
    setTempPosition(position);
  }, [position]);

  // Composant pour gérer les événements de la carte
  const MapEvents = () => {
    const map = useMap();
    mapRef.current = map;

    useMapEvents({
      click(e) {
        if (editMode) {
          const newPos = { lat: e.latlng.lat, lng: e.latlng.lng };
          setTempPosition(newPos);
          setShowConfirm(true);
          // Recentrer la carte sur la nouvelle position du marqueur
          map.setView([newPos.lat, newPos.lng], map.getZoom(), {
            animate: true
          });
        }
      },
      mousedown(e) {
        // Permettre le glisser de la carte si on ne clique pas sur le marqueur
        if (editMode && !e.originalEvent.target.classList.contains("leaflet-marker-icon")) {
          map.dragging.enable();
        }
      },
    });

    // Gérer les interactions de la carte
    useEffect(() => {
      map.dragging.enable();
      map.scrollWheelZoom.enable();
    }, [editMode, map]);

    // Recentrer la carte sur la position actuelle
    useEffect(() => {
      if (position && !editMode) {
        map.setView([position.lat, position.lng], map.getZoom(), {
          animate: true
        });
      }
    }, [position, editMode, map]);

    // Redimensionner la carte en mode plein écran
    useEffect(() => {
      setTimeout(() => {
        map.invalidateSize();
      }, 100); // Petit délai pour s'assurer que le DOM a été mis à jour
    }, [isFullScreen, map]);

    return null;
  };

  // Composant pour le marqueur déplaçable
  const DraggableMarker = () => {
    const eventHandlers = {
      dragstart() {
        const map = mapRef.current;
        if (map) {
          map.dragging.disable(); // Désactiver le glisser de la carte pendant le déplacement du marqueur
        }
      },
      drag() {
        // Mise à jour en temps réel de la position lors du glissement
        const marker = markerRef.current;
        if (marker) {
          const newPosition = marker.getLatLng();
          setTempPosition({ lat: newPosition.lat, lng: newPosition.lng });
        }
      },
      dragend() {
        const map = mapRef.current;
        const marker = markerRef.current;
        if (marker) {
          const newPosition = marker.getLatLng();
          setTempPosition({ lat: newPosition.lat, lng: newPosition.lng });
          setShowConfirm(true);
          
          // Recentrer la carte sur la position du marqueur
          if (map) {
            map.setView([newPosition.lat, newPosition.lng], map.getZoom(), {
              animate: true
            });
          }
        }
        if (map) {
          map.dragging.enable(); // Réactiver le glisser après le déplacement
        }
      },
    };

    return (
      <Marker
        draggable={editMode}
        eventHandlers={editMode ? eventHandlers : {}}
        position={editMode ? [tempPosition.lat, tempPosition.lng] : [position.lat, position.lng]}
        ref={markerRef}
      />
    );
  };

  const handleConfirmPosition = () => {
    onPositionChange(tempPosition.lat, tempPosition.lng);
    setShowConfirm(false);
    setEditMode(false);
  };

  const handleCancelPosition = () => {
    setTempPosition(position);
    setShowConfirm(false);
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md p-6 relative ${
        isFullScreen ? "fixed inset-0 z-50" : ""
      }`}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-800">Localisation</h3>
        <div className="space-x-2">
          <button
            onClick={() => setEditMode(!editMode)}
            className={`px-4 py-2 rounded-md ${
              editMode
                ? "bg-amber-500 hover:bg-amber-600 text-white"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            {editMode ? "Annuler l'édition" : "Modifier la position"}
          </button>
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md"
          >
            {isFullScreen ? "Quitter le plein écran" : "Plein écran"}
          </button>
        </div>
      </div>

      <div
        className={`${
          isFullScreen ? "h-[calc(100vh-120px)]" : "h-64"
        } rounded-lg overflow-hidden relative z-0`} // z-0 pour la carte
      >
        <MapContainer
          center={[position.lat, position.lng]}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          whenReady={() => {
            // The map instance can be accessed via the mapRef in useEffect or MapEvents
          }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <DraggableMarker />
          <MapEvents />
        </MapContainer>
      </div>

      <p className="mt-2 text-sm text-gray-500">
        {editMode
          ? "Mode édition: Glissez le marqueur pour le déplacer, ou cliquez sur la carte pour définir une nouvelle position. Utilisez la carte pour naviguer."
          : `Position actuelle: Lat: ${position.lat.toFixed(6)}, Lng: ${position.lng.toFixed(6)}`}
      </p>

      {/* Confirmation Dialog - Maintenant en superposition fixe au-dessus de la carte */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 ">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Confirmer la nouvelle position</h3>
            <p className="mb-4">Souhaitez-vous définir cette position comme nouvelle localisation?</p>
            <p className="mb-6 text-sm font-medium">
              Lat: {tempPosition.lat.toFixed(6)}, Lng: {tempPosition.lng.toFixed(6)}
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleCancelPosition}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmPosition}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}