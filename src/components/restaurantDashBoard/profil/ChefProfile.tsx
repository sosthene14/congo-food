import useAuthStore from "../../../store/authStore";

export const UserProfil = () => {
    const { user } = useAuthStore();

    console.log(user);

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement du profil...</p>
                </div>
            </div>
        );
    }

    // Filtrer et trier les horaires exceptionnels (7 derniers jours, du plus récent au plus ancien)
    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(today.getDate() - 7);

    const filteredAndSortedExceptions = user.restaurantOpeningHoursExceptions
        ?.filter(exception => new Date(exception.date) >= oneWeekAgo)
        .sort((a, b) => new Date(a.date) - new Date(b.date));


    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="mx-auto px-4">
                {/* Header du profil */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
                    <div className="bg-orange-500 h-32 relative">
                        <div className="absolute -bottom-16 left-8">
                            <div className="w-32 h-32 bg-white rounded-full p-2 shadow-lg">
                                {user.restaurantLogo ? (
                                    <img 
                                        src={user.restaurantLogo} 
                                        alt="Logo du restaurant"
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-orange-100 flex items-center justify-center">
                                        <span className="text-orange-500 text-3xl font-bold">
                                            {user.name?.charAt(0) || user.email?.charAt(0)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="pt-20 pb-8 px-8">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-2">{user.name}</h1>
                                <p className="text-gray-600 mb-1">{user.email}</p>
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                    <span className="capitalize bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                                        {user.role}
                                    </span>
                                    <span className={`px-3 py-1 rounded-full ${
                                        user.isActive 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-red-100 text-red-700'
                                    }`}>
                                        {user.isActive ? 'Actif' : 'Inactif'}
                                    </span>
                                </div>
                            </div>
                            
                            <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors duration-200">
                                Modifier le profil
                            </button>
                        </div>
                    </div>
                </div>

                {/* Informations du restaurant */}
                {user.role === 'restaurant' && (
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                <svg className="w-5 h-5 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                Informations du restaurant
                            </h2>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Nom du restaurant</label>
                                    <p className="text-gray-900 font-medium">{user.restaurantName || 'Non renseigné'}</p>
                                </div>
                                
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Adresse</label>
                                    <p className="text-gray-900">{user.restaurantAddress || 'Non renseignée'}</p>
                                </div>
                                
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Ville</label>
                                    <p className="text-gray-900">{user.restaurantCity || 'Non renseignée'}</p>
                                </div>
                                
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Téléphone</label>
                                    <p className="text-gray-900">{user.restaurantPhoneNumber || 'Non renseigné'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Position GPS */}
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                <svg className="w-5 h-5 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                Position GPS
                            </h2>
                            
                            {user.restaurantPosition ? (
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Latitude</label>
                                        <p className="text-gray-900 font-mono">{user.restaurantPosition.lat}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Longitude</label>
                                        <p className="text-gray-900 font-mono">{user.restaurantPosition.lng}</p>
                                    </div>
                                    <a 
                                        href={`https://www.google.com/maps?q=${user.restaurantPosition.lat},${user.restaurantPosition.lng}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-full mt-4 bg-orange-100 hover:bg-orange-200 text-orange-700 py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                                    >
                                        Voir sur la carte
                                    </a>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">Position non définie</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Horaires d'ouverture par défaut */}
                {user.role === 'restaurant' && user.restaurantDefaultOpeningHours && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            Horaires d'ouverture par défaut
                        </h2>
                        
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {Object.entries(user.restaurantDefaultOpeningHours).map(([day, hours]) => {
                                const dayNames = {
                                    monday: 'Lundi',
                                    tuesday: 'Mardi',
                                    wednesday: 'Mercredi',
                                    thursday: 'Jeudi',
                                    friday: 'Vendredi',
                                    saturday: 'Samedi',
                                    sunday: 'Dimanche'
                                };
                                
                                return (
                                    <div key={day} className="border border-gray-200 rounded-lg p-3">
                                        <h3 className="font-medium text-gray-900 mb-2">{dayNames[day]}</h3>
                                        {hours && hours.length > 0 ? (
                                            <div className="space-y-1">
                                                {hours.map((hour, index) => (
                                                    <p key={index} className="text-sm text-gray-600 bg-orange-50 px-2 py-1 rounded">
                                                        {hour.start} - {hour.end}
                                                    </p>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-red-500">Fermé</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Horaires d'ouverture exceptionnels */}
                {user.role === 'restaurant' && filteredAndSortedExceptions && filteredAndSortedExceptions.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            Horaires d'ouverture exceptionnels
                        </h2>
                        
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredAndSortedExceptions.map((exception, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-3">
                                    <h3 className="font-medium text-gray-900 mb-2">
                                        {new Date(exception.date).toLocaleDateString('fr-FR', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </h3>
                                    {exception.hours && exception.hours.length > 0 ? (
                                        <div className="space-y-1">
                                            {exception.hours.map((hour, hourIndex) => (
                                                <p key={hourIndex} className="text-sm text-gray-600 bg-orange-50 px-2 py-1 rounded">
                                                    {hour.start} - {hour.end}
                                                </p>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-red-500">Fermé</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Informations du compte */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <svg className="w-5 h-5 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                        </svg>
                        Informations du compte
                    </h2>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm font-medium text-gray-500">ID du compte</label>
                            <p className="text-gray-900 font-mono text-sm">{user.id}</p>
                        </div>
                        
                        <div>
                            <label className="text-sm font-medium text-gray-500">Date de création</label>
                            <p className="text-gray-900">
                                {new Date(user.createdAt).toLocaleDateString('fr-FR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        
                        <div>
                            <label className="text-sm font-medium text-gray-500">Dernière modification</label>
                            <p className="text-gray-900">
                                {new Date(user.updatedAt).toLocaleDateString('fr-FR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        
                        <div>
                            <label className="text-sm font-medium text-gray-500">Statut</label>
                            <div className="flex items-center mt-1">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    user.isActive ? 'bg-green-500' : 'bg-red-500'
                                }`}></div>
                                <span className={`text-sm font-medium ${
                                    user.isActive ? 'text-green-700' : 'text-red-700'
                                }`}>
                                    {user.isActive ? 'Compte actif' : 'Compte inactif'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};