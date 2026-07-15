import { User, MapPin, Phone, FileText, Star, Clock } from "lucide-react";
import { Restaurant } from "../../../store/useRestaurantStore";

interface SummaryCardProps {
  restaurant: Restaurant;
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
const isRestaurantOpen = (restaurant: Restaurant): boolean => {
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

export default function SummaryCard({ restaurant }: SummaryCardProps) {

  // Déterminer si le restaurant est ouvert
  const isOpen = isRestaurantOpen(restaurant);

  // Obtenir la prochaine ouverture si fermé
  const nextOpening = !isOpen ? getNextOpening(restaurant) : null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Résumé</h3>
      <dl className="space-y-4">
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <User className="mr-2 h-5 w-5 text-orange-500" />
            Nom
          </dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.restaurantName}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <MapPin className="mr-2 h-5 w-5 text-orange-500" />
            Adresse
          </dt>
          <dd className="mt-1 text-sm text-gray-900">
            {restaurant.restaurantAddress}, {restaurant.restaurantCity}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <Phone className="mr-2 h-5 w-5 text-orange-500" />
            Téléphone
          </dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.restaurantPhoneNumber}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <FileText className="mr-2 h-5 w-5 text-orange-500" />
            Description
          </dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.restaurantDescription}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <Star className="mr-2 h-5 w-5 text-orange-500" />
            Avis
          </dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.restaurantRatingCount} avis</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 flex items-center">
            <Clock className="mr-2 h-5 w-5 text-orange-500" />
            État
          </dt>
          <dd className="mt-1 text-sm flex items-center space-x-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              {isOpen ? "Ouvert" : "Fermé"}
            </span>
            {!isOpen && nextOpening && (
              <span className="text-sm text-gray-600">
                Ouverture prévue le {nextOpening.date} à {nextOpening.time}
              </span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}