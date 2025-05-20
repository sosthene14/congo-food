// import { Modal } from 'antd';
// import { DishDetailModal } from './dish/DishDetailsModal';
// import { useState } from 'react';

// import type { Dish } from '../../types/dish';

// interface NewDishesModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   dishes: Dish[];
// }

// export const NewDishesModal = ({ isOpen, onClose, dishes }: NewDishesModalProps) => {
//       const [isOpenDetails, setIsOpen] = useState(false)
//         const [selectedDish, setSelectedDish] = useState<Dish|null>(null)
    
//   return (
//     <Modal
//       title="Nouveaux plats de la semaine"
//       open={isOpen}
//       onCancel={onClose}
//       footer={null}
//       width={600}
//       centered
//     >
//               {selectedDish && <DishDetailModal  onClose={()=>setIsOpen(false)} isOpen={isOpenDetails} dish={selectedDish} />}
        
//       <div className="max-h-[60vh] overflow-y-auto">
//         {dishes.length > 0 ? (
//           <div className="space-y-4">
//             {dishes.map((dish) => (
//               <div
//               onClick={()=>{setSelectedDish(dish),setIsOpen(true)}}
//                 key={dish.id}
//                 className="flex cursor-pointer items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm"
//               >
//                 {dish.imageUrl ? (
//                   <img
//                     src={dish.imageUrl}
//                     alt={dish.name}
//                     className="w-12 h-12 rounded-md object-cover mr-3"
//                   />
//                 ) : (
//                   <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center mr-3">
//                     <span className="text-gray-500">🍽️</span>
//                   </div>
//                 )}
//                 <div className="flex-1">
//                   <h4 className="text-sm font-medium text-gray-800">{dish.name}</h4>
//                   <div className="flex items-center mt-1">
//                     <span className="text-xs text-gray-600 mr-2">{dish.price.toFixed(2)} XOF</span>
                    
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <div className="text-center text-gray-500 py-8">
//             Aucun nouveau plat ajouté cette semaine.
//           </div>
//         )}
//       </div>
//     </Modal>
//   );
// };
