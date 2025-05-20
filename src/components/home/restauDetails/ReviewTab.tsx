import { Star } from "lucide-react";
import { Review } from "./RestaurantsDetails";

interface ReviewsTabProps {
  reviews: Review[];
}

const ReviewsTab = ({ reviews }: ReviewsTabProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Commentaires</h2>
      {reviews?.length > 0 ? (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review?.id} className="border-b border-gray-100 pb-4">
              <div className="flex items-center mb-2">
                <span className="font-medium">{review?.userName}</span>
                <div className="flex ml-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-600">{review?.comment}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(review?.date).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">Aucun commentaire pour le moment.</p>
      )}
    </div>
  );
};

export default ReviewsTab;