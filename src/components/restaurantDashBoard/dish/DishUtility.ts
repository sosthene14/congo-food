
// import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
// import { useIngredientStore } from "../../../store/ingredientsStore";
// import { db } from "../../../config/firebaseConfig";
// import { Dish } from "../../../common/types";
// import { convertToBaseUnit, getUnitType } from "../../../common/utils";

// export const updateDishesAvailability = async () => {
//   const { ingredients } = useIngredientStore.getState();

//   try {
//     const dishesSnapshot = await getDocs(collection(db, "dishes"));
//     let updatedCount = 0;

//     for (const docSnapshot of dishesSnapshot.docs) {
//       const dish = docSnapshot.data() as Dish;
//       let isAvailable = true;

//       // Vérifier si le plat a des ingrédients requis
//       if (dish.ingredients && dish.ingredients.length > 0) {
//         isAvailable = dish.ingredients.every((reqIng) => {
//           const stockIngredient = ingredients.find((ing) => ing.name === reqIng.name);
//           if (!stockIngredient) return false; // Ingrédient non trouvé dans le stock

//           // Vérifier la compatibilité des types d'unités
//           const reqUnitType = reqIng.unitType || getUnitType(reqIng.unit);
//           const stockUnitType = stockIngredient.unitType || getUnitType(stockIngredient.unit);
//           if (reqUnitType !== stockUnitType) {
//             console.warn(
//               `Incompatibilité d'unités pour ${reqIng.name}: ${reqUnitType} (plat) vs ${stockUnitType} (stock)`
//             );
//             return false; // Unités incompatibles
//           }

//           // Convertir les quantités en unité de base
//           const requiredQuantityInBase = convertToBaseUnit(reqIng.quantity, reqIng.unit);
//           const availableQuantityInBase = convertToBaseUnit(stockIngredient.quantity, stockIngredient.unit);

//           return availableQuantityInBase >= requiredQuantityInBase;
//         });
//       }

//       // Mettre à jour uniquement si la disponibilité a changé
//       if (dish.isAvailable !== isAvailable) {
//         await updateDoc(doc(db, "dishes", docSnapshot.id), { isAvailable: isAvailable,availabilityStatus:isAvailable ? "available":"out_of_stock" });
//         updatedCount++;
//       }
//     }

 
//   } catch (error) {
//     console.error("Erreur lors de la mise à jour de la disponibilité des plats :", error);
//     throw error;
//   }
// };