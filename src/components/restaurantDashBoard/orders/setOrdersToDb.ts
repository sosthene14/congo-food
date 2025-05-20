
// import { doc, writeBatch, Timestamp } from 'firebase/firestore';
// import { db } from '../../../config/firebaseConfig';
// import { removeUndefinedValues } from '../../../common/utils';


// const fictionnalOrder = [
//   {
//     "id": "order_014",
//     "clientId": "client_136",
//     "items": [
//       {
//         "dishId": "0yKCDgXkNMjqVJbkD9DV",
//         "quantity": 2,
//         "price": 3000,
//         "customizations": [
//           {
//             "name": "Épices",
//             "option": "Extra épicé",
//             "price": 200
//           }
//         ],
//         "dietaryPreferences": ["sans sucre"],
//         "subtotal": 6400
//       },
//       {
//         "dishId": "7OYMqeJh4MhYOTXI5XOD",
//         "quantity": 1,
//         "price": 500,
//         "subtotal": 500
//       }
//     ],
//     "total": 6900,
//     "status": "pending",
//     "createdAt": "2025-04-30T12:00:00Z",
//     "updatedAt": "2025-04-30T12:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T15:00:00Z",
//     "canModifyUntil": "2025-04-28T15:00:00Z",
//     "canCancelUntil": "2025-04-28T15:00:00Z",
//     "payment": {
//       "method": "mtn_mobile_money",
//       "type": "client",
//       "status": "pending",
//       "amount": 6900
//     },
//     "delivery": {
//       "address": "101 Avenue des Champs, Yaoundé",
//       "location": {
//         "latitude": 3.8600,
//         "longitude": 11.5200
//       },
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_469",
//     "specialInstructions": "Livrer rapidement, réunion à 15h.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_015",
//     "clientId": "client_137",
//     "items": [
//       {
//         "dishId": "17NlHoR4OIGtDNBfLk2p",
//         "quantity": 1,
//         "price": 2500,
//         "customizations": [
//           {
//             "name": "Accompagnement",
//             "option": "Extra légumes",
//             "price": 300
//           }
//         ],
//         "subtotal": 2800
//       },
//       {
//         "dishId": "2tjmDe9rXVsssKH52DZz",
//         "quantity": 2,
//         "price": 2500,
//         "subtotal": 5000
//       }
//     ],
//     "total": 7800,
//     "status": "ready_for_delivery",
//     "createdAt": "2025-04-30T12:30:00Z",
//     "updatedAt": "2025-04-30T13:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T15:30:00Z",
//     "canModifyUntil": "2025-04-28T15:30:00Z",
//     "canCancelUntil": "2025-04-28T15:30:00Z",
//     "payment": {
//       "method": "orange_money",
//       "type": "client",
//       "status": "completed",
//       "amount": 7800,
//       "transactionId": "txn_795"
//     },
//     "delivery": {
//       "livreurId": "livreur_007",
//       "address": "23 Rue des Jardins, Douala",
//       "estimatedDeliveryTime": "2025-04-30T16:00:00Z",
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_470",
//     "prescripteurId": "prescripteur_005",
//     "commission": 390,
//     "commissionRate": 0.05,
//     "specialInstructions": "Inclure une facture détaillée.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_016",
//     "clientId": "client_138",
//     "items": [
//       {
//         "dishId": "3JY35x8HXWQWfQXb0799",
//         "quantity": 1,
//         "price": 2500,
//         "dietaryPreferences": ["végétarien"],
//         "subtotal": 2500
//       },
//       {
//         "dishId": "7OYMqeJh4MhYOTXI5XOD",
//         "quantity": 3,
//         "price": 500,
//         "subtotal": 1500
//       }
//     ],
//     "total": 4000,
//     "status": "pending",
//     "createdAt": "2025-04-30T13:00:00Z",
//     "updatedAt": "2025-04-30T13:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T16:00:00Z",
//     "canModifyUntil": "2025-04-28T16:00:00Z",
//     "canCancelUntil": "2025-04-28T16:00:00Z",
//     "payment": {
//       "method": "orange_money",
//       "type": "company",
//       "companyContribution": 4000,
//       "status": "pending",
//       "amount": 4000
//     },
//     "delivery": {
//       "address": "45 Boulevard de l'Amitié, Yaoundé",
//       "location": {
//         "latitude": 3.8650,
//         "longitude": 11.5250
//       },
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_471",
//     "specialInstructions": "Préparer sans viande.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_017",
//     "clientId": "client_139",
//     "items": [
//       {
//         "dishId": "0yKCDgXkNMjqVJbkD9DV",
//         "quantity": 1,
//         "price": 3000,
//         "subtotal": 3000
//       },
//       {
//         "dishId": "2tjmDe9rXVsssKH52DZz",
//         "quantity": 1,
//         "price": 2500,
//         "subtotal": 2500
//       }
//     ],
//     "total": 5500,
//     "status": "ready_for_delivery",
//     "createdAt": "2025-04-30T13:30:00Z",
//     "updatedAt": "2025-04-30T14:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T16:30:00Z",
//     "canModifyUntil": "2025-04-28T16:30:00Z",
//     "canCancelUntil": "2025-04-28T16:30:00Z",
//     "payment": {
//       "method": "mtn_mobile_money",
//       "type": "client",
//       "status": "completed",
//       "amount": 5500,
//       "transactionId": "txn_796"
//     },
//     "delivery": {
//       "livreurId": "livreur_008",
//       "address": "78 Rue de la Joie, Douala",
//       "estimatedDeliveryTime": "2025-04-30T17:00:00Z",
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_472",
//     "specialInstructions": "Livrer à la réception.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_018",
//     "clientId": "client_140",
//     "items": [
//       {
//         "dishId": "17NlHoR4OIGtDNBfLk2p",
//         "quantity": 2,
//         "price": 2500,
//         "customizations": [
//           {
//             "name": "Sauce",
//             "option": "Sans sauce",
//             "price": 0
//           }
//         ],
//         "subtotal": 5000
//       }
//     ],
//     "total": 5000,
//     "status": "pending",
//     "createdAt": "2025-04-30T14:00:00Z",
//     "updatedAt": "2025-04-30T14:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T17:00:00Z",
//     "canModifyUntil": "2025-04-28T17:00:00Z",
//     "canCancelUntil": "2025-04-28T17:00:00Z",
//     "payment": {
//       "method": "orange_money",
//       "type": "client",
//       "status": "pending",
//       "amount": 5000
//     },
//     "delivery": {
//       "address": "12 Avenue de la Paix, Yaoundé",
//       "location": {
//         "latitude": 3.8750,
//         "longitude": 11.5350
//       },
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_473",
//     "specialInstructions": "Emballer séparément.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_019",
//     "clientId": "client_141",
//     "items": [
//       {
//         "dishId": "3JY35x8HXWQWfQXb0799",
//         "quantity": 1,
//         "price": 2500,
//         "subtotal": 2500
//       },
//       {
//         "dishId": "7OYMqeJh4MhYOTXI5XOD",
//         "quantity": 2,
//         "price": 500,
//         "subtotal": 1000
//       }
//     ],
//     "total": 3500,
//     "status": "ready_for_delivery",
//     "createdAt": "2025-04-30T14:30:00Z",
//     "updatedAt": "2025-04-30T15:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T17:30:00Z",
//     "canModifyUntil": "2025-04-28T17:30:00Z",
//     "canCancelUntil": "2025-04-28T17:30:00Z",
//     "payment": {
//       "method": "mtn_mobile_money",
//       "type": "partial",
//       "companyContribution": 1500,
//       "status": "completed",
//       "amount": 3500,
//       "transactionId": "txn_797"
//     },
//     "delivery": {
//       "livreurId": "livreur_009",
//       "address": "56 Rue des Fleurs, Douala",
//       "estimatedDeliveryTime": "2025-04-30T18:00:00Z",
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_474",
//     "prescripteurId": "prescripteur_006",
//     "commission": 175,
//     "commissionRate": 0.05,
//     "specialInstructions": "Livrer au 2ème étage.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_020",
//     "clientId": "client_142",
//     "items": [
//       {
//         "dishId": "2tjmDe9rXVsssKH52DZz",
//         "quantity": 3,
//         "price": 2500,
//         "dietaryPreferences": ["sans gluten"],
//         "subtotal": 7500
//       }
//     ],
//     "total": 7500,
//     "status": "pending",
//     "createdAt": "2025-04-30T15:00:00Z",
//     "updatedAt": "2025-04-30T15:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T18:00:00Z",
//     "canModifyUntil": "2025-04-28T18:00:00Z",
//     "canCancelUntil": "2025-04-28T18:00:00Z",
//     "payment": {
//       "method": "orange_money",
//       "type": "client",
//       "status": "pending",
//       "amount": 7500
//     },
//     "delivery": {
//       "address": "89 Avenue du Soleil, Yaoundé",
//       "location": {
//         "latitude": 3.8800,
//         "longitude": 11.5400
//       },
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_475",
//     "specialInstructions": "Préparer sans gluten.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_021",
//     "clientId": "client_143",
//     "items": [
//       {
//         "dishId": "0yKCDgXkNMjqVJbkD9DV",
//         "quantity": 1,
//         "price": 3000,
//         "customizations": [
//           {
//             "name": "Accompagnement",
//             "option": "Riz supplémentaire",
//             "price": 500
//           }
//         ],
//         "subtotal": 3500
//       },
//       {
//         "dishId": "17NlHoR4OIGtDNBfLk2p",
//         "quantity": 1,
//         "price": 2500,
//         "subtotal": 2500
//       }
//     ],
//     "total": 6000,
//     "status": "ready_for_delivery",
//     "createdAt": "2025-04-30T15:30:00Z",
//     "updatedAt": "2025-04-30T16:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T18:30:00Z",
//     "canModifyUntil": "2025-04-28T18:30:00Z",
//     "canCancelUntil": "2025-04-28T18:30:00Z",
//     "payment": {
//       "method": "mtn_mobile_money",
//       "type": "client",
//       "status": "completed",
//       "amount": 6000,
//       "transactionId": "txn_798"
//     },
//     "delivery": {
//       "livreurId": "livreur_010",
//       "address": "34 Rue des Palmiers, Douala",
//       "estimatedDeliveryTime": "2025-04-30T19:00:00Z",
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_476",
//     "specialInstructions": "Sonner deux fois.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_022",
//     "clientId": "client_144",
//     "items": [
//       {
//         "dishId": "7OYMqeJh4MhYOTXI5XOD",
//         "quantity": 4,
//         "price": 500,
//         "subtotal": 2000
//       },
//       {
//         "dishId": "3JY35x8HXWQWfQXb0799",
//         "quantity": 1,
//         "price": 2500,
//         "subtotal": 2500
//       }
//     ],
//     "total": 4500,
//     "status": "pending",
//     "createdAt": "2025-04-30T16:00:00Z",
//     "updatedAt": "2025-04-30T16:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T19:00:00Z",
//     "canModifyUntil": "2025-04-28T19:00:00Z",
//     "canCancelUntil": "2025-04-28T19:00:00Z",
//     "payment": {
//       "method": "orange_money",
//       "type": "company",
//       "companyContribution": 4500,
//       "status": "pending",
//       "amount": 4500
//     },
//     "delivery": {
//       "address": "67 Boulevard de la République, Yaoundé",
//       "location": {
//         "latitude": 3.8850,
//         "longitude": 11.5450
//       },
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_477",
//     "specialInstructions": "Livrer avant la réunion.",
//     "isFastFood": false
//   },
//   {
//     "id": "order_023",
//     "clientId": "client_145",
//     "items": [
//       {
//         "dishId": "2tjmDe9rXVsssKH52DZz",
//         "quantity": 1,
//         "price": 2500,
//         "customizations": [
//           {
//             "name": "Piment",
//             "option": "Extra piment",
//             "price": 200
//           }
//         ],
//         "subtotal": 2700
//       },
//       {
//         "dishId": "17NlHoR4OIGtDNBfLk2p",
//         "quantity": 1,
//         "price": 2500,
//         "subtotal": 2500
//       }
//     ],
//     "total": 5200,
//     "status": "ready_for_delivery",
//     "createdAt": "2025-04-30T16:30:00Z",
//     "updatedAt": "2025-04-30T17:00:00Z",
//     "scheduledDeliveryDate": "2025-04-30T19:30:00Z",
//     "canModifyUntil": "2025-04-28T19:30:00Z",
//     "canCancelUntil": "2025-04-28T19:30:00Z",
//     "payment": {
//       "method": "mtn_mobile_money",
//       "type": "client",
//       "status": "completed",
//       "amount": 5200,
//       "transactionId": "txn_799"
//     },
//     "delivery": {
//       "livreurId": "livreur_011",
//       "address": "90 Rue de l'Espoir, Douala",
//       "estimatedDeliveryTime": "2025-04-30T20:00:00Z",
//       "deliveryConfirmed": false
//     },
//     "companyId": "company_478",
//     "prescripteurId": "prescripteur_007",
//     "commission": 260,
//     "commissionRate": 0.05,
//     "specialInstructions": "Appeler à l'arrivée.",
//     "isFastFood": false
//   }
// ]

// interface Order {
//   id: string;
//   clientId: string;
//   items: Array<{
//     dishId: string;
//     quantity: number;
//     price: number;
//     customizations?: Array<{ name: string; option: string; price?: number }>;
//     dietaryPreferences?: string[];
//     subtotal: number;
//   }>;
//   total: number;
//   status: string;
//   createdAt: Date;
//   updatedAt: Date;
//   scheduledDeliveryDate: Date;
//   canModifyUntil?: Date;
//   canCancelUntil?: Date;
//   modificationHistory?: Array<{
//     modifiedAt: Date;
//     modifiedBy: string;
//     previousItems: Array<any>;
//     reason?: string;
//   }>;
//   payment: {
//     method: string;
//     type: string;
//     companyContribution?: number;
//     transactionId?: string;
//     status: string;
//     amount: number;
//   };
//   delivery?: {
//     livreurId?: string;
//     address: string;
//     estimatedDeliveryTime?: Date;
//     actualDeliveryTime?: Date;
//     location?: { latitude: number; longitude: number };
//     deliveryComment?: string;
//     deliveryConfirmed: boolean;
//   };
//   companyId: string;
//   prescripteurId?: string;
//   commission?: number;
//   commissionRate?: number;
//   rating?: {
//     score: number;
//     comment?: string;
//     photoUrl?: string;
//     createdAt: Date;
//   };
//   specialInstructions?: string;
//   isFastFood?: boolean;
// }

// // Function to upload fictional orders to Firestore
// export async function setFictionalOrders(orders: Order[] = fictionnalOrder): Promise<void> {
//     try {
//       // Validate orders
//       if (!Array.isArray(orders) || orders.length === 0) {
//         throw new Error('No orders provided or invalid data format');
//       }
  
//       // Initialize batch
//       const batch = writeBatch(db);
  
//       // Process each order
//       for (const order of orders) {
//         // Validate order ID
//         if (!order.id) {
//           throw new Error(`Order missing ID: ${JSON.stringify(order)}`);
//         }
  
//         // Convert string dates to Date objects first, then to Firestore Timestamps
//         const firestoreOrder = {
//           ...order,
//           createdAt: order.createdAt ? Timestamp.fromDate(new Date(order.createdAt)) : null,
//           updatedAt: order.updatedAt ? Timestamp.fromDate(new Date(order.updatedAt)) : null,
//           scheduledDeliveryDate: order.scheduledDeliveryDate ? Timestamp.fromDate(new Date(order.scheduledDeliveryDate)) : null,
//           canModifyUntil: order.canModifyUntil ? Timestamp.fromDate(new Date(order.canModifyUntil)) : null,
//           canCancelUntil: order.canCancelUntil ? Timestamp.fromDate(new Date(order.canCancelUntil)) : null,
//           modificationHistory: order.modificationHistory?.map((history) => ({
//             ...history,
//             modifiedAt: history.modifiedAt ? Timestamp.fromDate(new Date(history.modifiedAt)) : null
//           })),
//           delivery: order.delivery
//             ? {
//                 ...order.delivery,
//                 estimatedDeliveryTime: order.delivery.estimatedDeliveryTime
//                   ? Timestamp.fromDate(new Date(order.delivery.estimatedDeliveryTime))
//                   : null,
//                 actualDeliveryTime: order.delivery.actualDeliveryTime
//                   ? Timestamp.fromDate(new Date(order.delivery.actualDeliveryTime))
//                   : null
//               }
//             : undefined,
//           rating: order.rating
//             ? {
//                 ...order.rating,
//                 createdAt: order.rating.createdAt ? Timestamp.fromDate(new Date(order.rating.createdAt)) : null
//               }
//             : undefined
//         };
  
//         // Add to batch
//         const orderRef = doc(db, 'orders', order.id);
//         batch.set(orderRef, removeUndefinedValues(firestoreOrder));
//       }
  
//       // Commit the batch
//       await batch.commit();
//       console.log(`Successfully uploaded ${orders.length} orders to Firestore`);
//     } catch (error: any) {
//       console.error('Error uploading orders:', error);
//       throw new Error(`Failed to upload orders: ${error.message}`);
//     }
//   }