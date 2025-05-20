import { Restaurant } from "../../../store/useRestaurantStore";

interface AboutTabProps {
  restaurant?: Restaurant;
}

const AboutTab = ({ restaurant }: AboutTabProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">À propos de {restaurant?.restaurantName}</h2>
      <p className="text-gray-600 leading-relaxed">
        {restaurant?.restaurantDescription ?? "Aucune description disponible pour ce restaurant."}
      </p>
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Détails</h3>
        <p className="text-gray-600">
          Adresse: {restaurant?.restaurantAddress}, {restaurant?.restaurantCity}
        </p>
        <p className="text-gray-600 mt-1">
          Note: {restaurant?.restaurantRatingCount?.toFixed(1) ?? "Nouveau"} (
          {restaurant?.restaurantRatingCount ?? 0} avis)
        </p>
      </div>
    </div>
  );
};

export default AboutTab;