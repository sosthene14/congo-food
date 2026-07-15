import React from 'react';
import { MapPin, Star, Clock, Phone, Tag } from 'lucide-react';
import { Restaurant } from '../store/useRestaurantStore';
import { useLocationStore } from '../store/useLocationStore';
import { Coordinates, CoordinatesUser, getFormattedDistance } from '../types/lib';
import { useNavigate } from 'react-router-dom';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick?: () => void;
}

// Fonction pour vérifier si l'heure actuelle est dans une plage horaire
const isTimeInRange = (currentTime: Date, start: string, end: string): boolean => {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);

  const startTime = new Date(currentTime);
  startTime.setHours(startHour, startMinute, 0, 0);

  const endTime = new Date(currentTime);
  endTime.setHours(endHour, endMinute, 0, 0);

  return currentTime >= startTime && currentTime <= endTime;
};

// Fonction pour déterminer si le restaurant est ouvert
export const isRestaurantOpen = (restaurant: Restaurant): boolean => {
  const now = new Date();
  const today = now.toISOString().split("T")[0]; // Format YYYY-MM-DD
  const dayOfWeek = now.toLocaleString("en-US", { weekday: "long" }).toLowerCase();

  // Vérifier les heures exceptionnelles pour aujourd'hui
  const todayException = restaurant.restaurantOpeningHoursExceptions?.find(
    (exception) => exception.date.split("T")[0] === today
  );

  if (todayException && todayException.hours?.length > 0) {
    return todayException.hours.some((hour) => isTimeInRange(now, hour.start, hour.end));
  }

  // Si pas d'exception, vérifier les heures par défaut
  const defaultHours = restaurant.restaurantDefaultOpeningHours?.[dayOfWeek];
  if (defaultHours && defaultHours.length > 0) {
    return defaultHours.some((hour) => isTimeInRange(now, hour.start, hour.end));
  }

  return false;
};

// Fonction pour trouver la prochaine ouverture prévue
const getNextOpening = (restaurant: Restaurant): { date: string; time: string } | null => {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const dayOfWeek = now.toLocaleString("en-US", { weekday: "long" }).toLowerCase();

  // Vérifier les exceptions pour aujourd'hui et les 7 prochains jours
  const futureExceptions = restaurant.restaurantOpeningHoursExceptions
    ?.filter((exception) => new Date(exception.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (futureExceptions && futureExceptions.length > 0) {
    for (const exception of futureExceptions) {
      if (exception.hours?.length > 0) {
        const exceptionDate = new Date(exception.date);
        if (exceptionDate.toISOString().split("T")[0] === today) {
          // Vérifier si une plage horaire future existe aujourd'hui
          const futureHours = exception.hours.filter((hour) => {
            const [hourStart] = hour.start.split(":").map(Number);
            const hourDate = new Date(now);
            hourDate.setHours(hourStart, 0, 0, 0);
            return hourDate > now;
          });
          if (futureHours.length > 0) {
            return {
              date: exceptionDate.toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
              time: futureHours[0].start,
            };
          }
        } else {
          // Renvoyer la première plage horaire du prochain jour avec exception
          return {
            date: exceptionDate.toLocaleDateString("fr-FR", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }),
            time: exception.hours[0].start,
          };
        }
      }
    }
  }

  // Si pas d'exceptions, vérifier les heures par défaut pour les 7 prochains jours
  const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(now);
    nextDate.setDate(now.getDate() + i);
    const nextDayOfWeek = daysOfWeek[nextDate.getDay() === 0 ? 6 : nextDate.getDay() - 1];
    const defaultHours = restaurant.restaurantDefaultOpeningHours?.[nextDayOfWeek];

    if (defaultHours && defaultHours.length > 0) {
      return {
        date: nextDate.toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        time: defaultHours[0].start,
      };
    }
  }

  return null;
};

const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const { userLocation } = useLocationStore();
  const navigate = useNavigate();

  // Déterminer si le restaurant est ouvert
  const isOpen = isRestaurantOpen(restaurant);

  // Obtenir la prochaine ouverture si fermé
  const nextOpening = !isOpen ? getNextOpening(restaurant) : null;

  const distance = userLocation 
    ? getFormattedDistance(userLocation as Coordinates, restaurant.restaurantPosition as CoordinatesUser) 
    : 'Distance inconnue';

  return (
    <div 
      className="relative w-full h-80 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
      onClick={() => navigate("/restaurants/details/" + restaurant.customId)}
    >
      {/* Badge for promo or special offers */}
      {restaurant?.restauranthasPromo && (
        <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold z-10 flex items-center">
          <Tag className="w-3 h-3 mr-1" />
          Promo
        </div>
      )}
      
      {/* Image with gradient overlay */}
      <div className="relative h-1/2 overflow-hidden">
        <img
          src={restaurant?.restaurantImage}
          alt={restaurant?.restaurantName}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        
        {/* Open/Closed Status Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full flex items-center space-x-1 ${
              isOpen ? 'bg-green-600' : 'bg-red-600'
            } text-white shadow-md`}
          >
            <Clock className="w-3 h-3" />
            <span>{isOpen ? 'Ouvert' : 'Fermé'}</span>
            {!isOpen && nextOpening && (
              <span className="text-xs">
                ({nextOpening.date} à {nextOpening.time})
              </span>
            )}
          </span>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 bg-white h-1/2">
        <div className="flex justify-between items-start">
          <h2 className="text-lg font-bold text-gray-800 line-clamp-1">{restaurant?.restaurantName}</h2>
          <div className="flex items-center bg-yellow-100 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 text-sm font-medium text-gray-700">{restaurant?.restaurantRatingCount?.toFixed(1)}</span>
          </div>
        </div>
        
        {/* Address with distance */}
        <div className="flex items-center mt-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4 mr-1 text-gray-400 flex-shrink-0" />
          <span className="line-clamp-1">{restaurant?.restaurantAddress}</span>
        </div>
        
        {/* Distance */}
        <div className="mt-1 text-sm text-gray-500 pl-5">
          à <span className="font-medium text-gray-700">{distance}</span> de votre position
        </div>
        
        {/* Phone if available */}
        {restaurant.restaurantPhoneNumber && (
          <div className="flex items-center mt-2 text-sm text-gray-500">
            <Phone className="w-4 h-4 mr-1 text-gray-400" />
            <span>{restaurant.restaurantPhoneNumber}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantCard;