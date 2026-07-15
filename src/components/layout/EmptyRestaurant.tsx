import { NavLink } from 'react-router-dom';
import { useRestaurant } from '../../hooks/useRestaurant';
import toast from 'react-hot-toast';

const EmptyRestaurants = () => {


    const {fetchRestaurants} = useRestaurant()

const handleRefresh = async () => {
  try {
    await fetchRestaurants();
    toast.success("Mise à jour effectuée avec succès");
  } catch (error) {
    console.error("Erreur lors de la mise à jour :", error);
    toast.error("Échec de la mise à jour");
  }
};


  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* Illustration/Icon */}
      <div className="relative mb-8">
        <div className="w-32 h-32 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center shadow-lg">
          <svg 
            className="w-16 h-16 text-orange-500" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" 
            />
          </svg>
        </div>
        {/* Floating elements for decoration */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-bounce"></div>
        <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-red-400 rounded-full animate-pulse"></div>
      </div>

      {/* Main message */}
      <div className="text-center max-w-md mx-auto mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          Aucun restaurant disponible pour l'instant
        </h3>
        <p className="text-gray-600 leading-relaxed mb-6">
          Notre plateforme n'a pas encore de restaurants partenaires dans votre région. 
          Mais ne vous inquiétez pas, nous travaillons dur pour vous apporter les meilleurs établissements !
        </p>
      </div>

      {/* Call to action */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <NavLink 
          to="/register" 
          className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
        >
          <svg 
            className="w-5 h-5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 6v6m0 0v6m0-6h6m-6 0H6" 
            />
          </svg>
          Soyez le premier à ajouter votre restaurant
        </NavLink>
        
        <button 
          className="text-orange-600 border-2 border-orange-200 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 flex items-center gap-2"
          onClick={() => handleRefresh()}
        >
          <svg 
            className="w-5 h-5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
            />
          </svg>
          Actualiser
        </button>
      </div>

      {/* Additional info */}
      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500 mb-4">
          Vous êtes propriétaire d'un restaurant ?
        </p>
        <div className="flex flex-wrap justify-center gap-6 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Inscription gratuite
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Configuration simple
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Visibilité immédiate
          </span>
        </div>
      </div>
    </div>
  );
};

export default EmptyRestaurants;