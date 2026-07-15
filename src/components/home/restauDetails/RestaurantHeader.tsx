 import { Clock, Star } from "lucide-react";
import { Restaurant } from "../../../store/useRestaurantStore";
import { isRestaurantOpen } from "../../RestaurantCard";

interface RestaurantHeaderProps {
  restaurant?: Restaurant;
}

// Fonction pour trouver la prochaine ouverture prévue
const getNextOpening = (restaurant: Restaurant): { date: string; time: string } | null => {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
 
  // Vérifier les exceptions pour aujourd'hui et les 7 prochains jours
  const futureExceptions = restaurant.restaurantOpeningHoursExceptions
    ?.filter((exception) => new Date(exception.date) >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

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
  const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(now);
    nextDate.setDate(now.getDate() + i);
    const nextDayOfWeek = daysOfWeek[nextDate.getDay() === 0 ? 6 : nextDate.getDay() - 1];
    const defaultHours = restaurant.restaurantDefaultOpeningHours?.[nextDayOfWeek as keyof typeof restaurant.restaurantDefaultOpeningHours];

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

const RestaurantHeader = ({ restaurant }: RestaurantHeaderProps) => {
  const getDayName = () => {
      const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
      if (!restaurant) return days[new Date().getDay()];
      return days[new Date().getDay()] as keyof typeof restaurant.restaurantDefaultOpeningHours;
    };

  const currentDay = getDayName();
  const today = new Date().toISOString().split("T")[0];
  
  // Vérifier les heures exceptionnelles pour aujourd'hui
  const todayException = restaurant?.restaurantOpeningHoursExceptions?.find(
    (exception) => exception.date.split("T")[0] === today
  );
  
  // Utiliser les heures exceptionnelles si disponibles, sinon les heures par défaut
  const todaysHours = todayException?.hours ?? restaurant?.restaurantDefaultOpeningHours?.[currentDay] ?? [];

  // Déterminer si le restaurant est ouvert
  const isOpen = restaurant ? isRestaurantOpen(restaurant) : false;

  // Obtenir la prochaine ouverture si fermé
  const nextOpening = restaurant && !isOpen ? getNextOpening(restaurant) : null;
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
      <div className="relative h-64">
        <img
          src={restaurant?.restaurantImage ?? "/api/placeholder/800/300"}
          alt={restaurant?.restaurantName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end">
          <div className="p-6 text-white w-full">
            <h1 className="text-3xl font-bold">{restaurant?.restaurantName}</h1>
            <div className="flex items-center mt-2">
              <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
              <span className="ml-2 text-sm">
                {restaurant?.restaurantRatingCount?.toFixed(1) ?? "Nouveau"}
                {restaurant?.restaurantRatingCount ? ` (${restaurant.restaurantRatingCount} avis)` : ""}
              </span>
            </div>
            <p className="text-sm mt-2">
              {restaurant?.restaurantAddress}, {restaurant?.restaurantCity}
            </p>
          </div>
        </div>
        <div className="absolute top-6 right-6 bg-white p-3 rounded-full shadow-lg">
          <img
            src={restaurant?.restaurantLogo ?? "/api/placeholder/80/80"}
            alt="Logo"
            className="w-16 h-16 rounded-full object-cover"
          />
        </div>
      </div>
     <div className="p-6">
          <div className="flex items-center mb-4">
            <Clock className="h-5 w-5 text-orange-500 mr-2" />
            <div className="text-sm">
              <span className={`font-medium ${isOpen ? "text-green-600" : "text-red-600"}`}>
                {isOpen ? "Ouvert" : "Fermé"}
              </span>
              {!isOpen && nextOpening && (
                <span className="ml-2 text-gray-600">
                  (Ouverture prévue le {nextOpening.date} à {nextOpening.time})
                </span>
              )}
              <span className="mx-2">•</span>
              {todaysHours.length > 0 ? (
                todaysHours.map((period: { start: string; end: string }, i: number) => (
                  <span key={i}>
                    {i > 0 && ", "}
                    {period.start} - {period.end}
                  </span>
                ))
              ) : (
                <span>Fermé aujourd'hui</span>
              )}
            </div>
          </div>
        </div>
    </div>
  );
};

export default RestaurantHeader;