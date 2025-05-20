import { User, MapPin, Phone, FileText, Star, Clock } from "lucide-react";
import { Restaurant } from "../../../store/useRestaurantStore";

interface SummaryCardProps {
  restaurant: Restaurant;
}

export default function SummaryCard({ restaurant }: SummaryCardProps) {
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
          <dd className="mt-1 text-sm">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${restaurant.isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              {restaurant.isOpen ? "Ouvert" : "Fermé"}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}