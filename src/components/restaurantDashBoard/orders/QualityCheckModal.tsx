
// import { useState } from "react";
// import { Modal, Checkbox, Button, message } from "antd";
// import { Dish, Order } from "../../../common/types";
// import { motion } from "framer-motion";
// import { doc, updateDoc } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";

// interface QualityCheckModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   order: Order;
//   dishes: Dish[];
//   onConfirm: (orderId: string) => void;
// }

// export const QualityCheckModal = ({
//   isOpen,
//   onClose,
//   order,
//   dishes,
//   onConfirm,
// }: QualityCheckModalProps) => {
//   const [qualityChecks, setQualityChecks] = useState<{ [dishId: string]: boolean }>(
//     order?.items?.reduce((acc, item) => ({ ...acc, [item?.dishId]: false }), {})
//   );

//   const allChecked = Object.values(qualityChecks).every((checked) => checked);

//   const handleCheckboxChange = (dishId: string, checked: boolean) => {
//     setQualityChecks((prev) => ({ ...prev, [dishId]: checked }));
//   };

//   const handleConfirm = async () => {
//     try {
//       const orderRef = doc(db, "orders", order.id);
//       await updateDoc(orderRef, { status: "ready_for_delivery", readyTime: new Date().toISOString() });
//       onConfirm(order.id);
//       message.success(`Commande #${order.id} marquée comme prête.`);
//       onClose();
//     } catch (error) {
//       console.error("Erreur lors de la mise à jour du statut :", error);
//       message.error("Erreur lors de la mise à jour du statut de la commande.");
//     }
//   };

//   return (
//     <Modal
//       title={`Vérification de la qualité - Commande #${order.id}`}
//       open={isOpen}
//       onCancel={onClose}
//       footer={[
//         <Button key="cancel" onClick={onClose}>
//           Annuler
//         </Button>,
//         <Button
//           key="confirm"
//           type="primary"
//           onClick={handleConfirm}
//           disabled={!allChecked}
//           className={allChecked ? "bg-green-500 hover:bg-green-600" : ""}
//         >
//           Confirmer
//         </Button>,
//       ]}
//       centered
//     >
//       <div className="space-y-4">
//         <p className="text-sm text-gray-600">
//           Veuillez confirmer que chaque plat respecte les standards de qualité.
//         </p>
//         {order?.items?.map((item) => {
//           const dish = dishes.find((d) => d.id == item.dishId);
//           if (!dish) return null;

//           return (
//             <motion.div
//               key={item.dishId}
//               className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
//               initial={{ opacity: 0, y: 10 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.2 }}
//             >
//               <div className="flex items-center space-x-3">
//                 {dish.imageUrl && (
//                   <img
//                     src={dish.imageUrl}
//                     alt={dish.name}
//                     className="w-10 h-10 rounded-md object-cover"
//                   />
//                 )}
//                 <div>
//                   <p className="text-sm font-medium text-gray-800">{dish.name}</p>
//                   <p className="text-xs text-gray-500">Quantité: {item.quantity}</p>
//                 </div>
//               </div>
//               <Checkbox
//                 checked={qualityChecks[item.dishId]}
//                 onChange={(e) => handleCheckboxChange(item.dishId, e.target.checked)}
//                 className="text-green-500"
//               />
//             </motion.div>
//           );
//         })}
//       </div>
//     </Modal>
//   );
// };
