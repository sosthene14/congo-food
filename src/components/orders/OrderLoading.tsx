 import { Loader2, Package, AlertTriangle, RefreshCw } from 'lucide-react';

// Composant de chargement amélioré
export const LoadingState = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-orange-500 text-white px-6 py-4">
          <div className="flex items-center space-x-3">
            <Package className="w-6 h-6" />
            <h2 className="text-lg font-bold">Chargement de la commande</h2>
          </div>
        </div>
        <div className="px-6 py-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
              <div className="absolute inset-0 border-4 border-orange-200 rounded-full animate-pulse"></div>
            </div>
            <div className="text-center">
              <p className="text-gray-600 font-medium">Récupération des détails...</p>
              <p className="text-sm text-gray-500 mt-1">Veuillez patienter</p>
            </div>
            {/* Animation de barres de chargement */}
            <div className="w-full space-y-2">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500 rounded-full animate-pulse" style={{width: '60%'}}></div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-orange-400 rounded-full animate-pulse delay-75" style={{width: '40%'}}></div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-orange-300 rounded-full animate-pulse delay-150" style={{width: '80%'}}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant d'erreur amélioré
export const NotFoundState = ({ onRetry }: { onRetry?: () => void }) => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-orange-500 text-white px-6 py-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-6 h-6" />
            <h2 className="text-lg font-bold">Commande introuvable</h2>
          </div>
        </div>
        <div className="px-6 py-8">
          <div className="flex flex-col items-center space-y-6">
            {/* Icône d'erreur avec animation */}
            <div className="relative">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center">
                <Package className="w-10 h-10 text-orange-400" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-gray-800">Oups ! Commande non trouvée</h3>
              <p className="text-gray-600">
                La commande que vous recherchez n'existe pas ou a été supprimée.
              </p>
              <p className="text-sm text-gray-500">
                Vérifiez le numéro de commande et réessayez.
              </p>
            </div>

            {/* Boutons d'action */}
            <div className="w-full space-y-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Réessayer</span>
                </button>
              )}
              <button className="w-full border-2 border-orange-200 hover:border-orange-300 text-orange-600 font-medium py-3 px-4 rounded-lg transition-colors duration-200">
                Retour à l'accueil
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant d'erreur générique
export const ErrorState = ({ error, onRetry }: { error?: string; onRetry?: () => void }) => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-red-500 text-white px-6 py-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-6 h-6" />
            <h2 className="text-lg font-bold">Erreur de chargement</h2>
          </div>
        </div>
        <div className="px-6 py-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-gray-800">Une erreur s'est produite</h3>
              <p className="text-gray-600">
                {error || "Impossible de charger les détails de la commande."}
              </p>
              <p className="text-sm text-gray-500">
                Vérifiez votre connexion internet et réessayez.
              </p>
            </div>

            <div className="w-full space-y-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Réessayer</span>
                </button>
              )}
              <button className="w-full border-2 border-gray-200 hover:border-gray-300 text-gray-600 font-medium py-3 px-4 rounded-lg transition-colors duration-200">
                Signaler le problème
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

 