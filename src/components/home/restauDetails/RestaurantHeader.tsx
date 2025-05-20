import { Clock, Star } from "lucide-react";
import { Restaurant } from "../../../store/useRestaurantStore";

interface RestaurantHeaderProps {
  restaurant?: Restaurant;
}

const RestaurantHeader = ({ restaurant }: RestaurantHeaderProps) => {
  const getDayName = (): string => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    return days[new Date().getDay()];
  };

  const currentDay = getDayName();
  const todaysHours = restaurant?.restaurantDefaultOpeningHours?.[currentDay] ?? [];

  const isRestaurantOpenNow = (): boolean => {
    if (!restaurant?.isOpen) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    const today = now.toISOString().split("T")[0];
    const exceptions = restaurant?.restaurantOpeningHoursExceptions;

    if (exceptions?.[today]) {
      return exceptions[today].some((period) => currentTime >= period.start && currentTime <= period.end);
    }

    return todaysHours.some((period) => currentTime >= period.start && currentTime <= period.end);
  };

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
                {restaurant?.restaurantRating?.toFixed(1) ?? "Nouveau"}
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
            <span className={`font-medium ${isRestaurantOpenNow() ? "text-green-600" : "text-red-600"}`}>
              {isRestaurantOpenNow() ? "Ouvert" : "Fermé"}
            </span>
            <span className="mx-2">•</span>
            {todaysHours.map((period, i) => (
              <span key={i}>
                {i > 0 && ", "}
                {period.start} - {period.end}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantHeader;