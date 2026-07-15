

import RestaurantCard  from '../components/RestaurantCard';
import { useRestaurantStore } from '../store/useRestaurantStore';


     const RestaurantList: React.FC = () => {

      const {restaurants} = useRestaurantStore()
        
  

         return (
             <div>
                 <main className=" mx-auto p-4">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         {restaurants?.filter((i)=>i?.restaurantName?.length > 0).map((restaurant) => (
                             <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                         ))}
                     </div>
                 </main>
             </div>
         );
     };

     export default RestaurantList;