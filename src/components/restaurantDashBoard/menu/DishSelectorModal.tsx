// import { useState, useMemo, useEffect } from "react";
// import { Search, Trash2, GripVertical, ArrowLeftRight } from "lucide-react";
// import { Dish, Category } from "../../../common/types";
// import { Modal, message } from "antd";
// import {
//   DndContext,
//   closestCenter,
//   useSensor,
//   useSensors,
//   PointerSensor,
//   DragEndEvent,
//   DragStartEvent,
//   DragOverlay,
//   DragOverEvent,
// } from "@dnd-kit/core";
// import {
//   SortableContext,
//   useSortable,
//   verticalListSortingStrategy,
// } from "@dnd-kit/sortable";
// import { CSS } from "@dnd-kit/utilities";
// import { motion } from "framer-motion";

// // Interfaces
// interface DishAssignment {
//   date: string;
//   mealType: string;
//   dishIds: string[];
// }

// interface DishItem {
//   id: string;
//   dish: Dish;
//   categoryName: string;
// }

// interface DragData {
//   type: "dish" | "calendarDish" | "cell";
//   dish?: Dish;
//   dishId?: string;
//   cellId?: string;
//   categoryName?: string;
//   id?: string;
// }

// interface DishSelectorModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   menuName: string;
//   filteredDishes: Dish[];
//   categories: Category[];
//   addDishesToMenu: (dishes: DishAssignment[]) => void;
//   dishSearchTerm: string;
//   setDishSearchTerm: (value: string) => void;
//   weekStartDate?: Date | { seconds: number; nanoseconds: number };
//   existingDishes?: DishAssignment[];
//   onWeekChange?: (date: Date) => void;
// }

// interface WeekDay {
//   date: string;
//   label: string;
// }

// // Utility function to get week days
// const getWeekDays = (
//   startDate?: Date | { seconds: number; nanoseconds: number }
// ): WeekDay[] => {
//   let date = new Date();
//   if (startDate) {
//     if (startDate instanceof Date) {
//       date = startDate;
//     } else if ("seconds" in startDate) {
//       date = new Date(startDate.seconds * 1000);
//     }
//   }
//   if (isNaN(date.getTime())) {
//     date = new Date();
//   }
//   const days: WeekDay[] = [];
//   for (let i = 0; i < 7; i++) {
//     const day = new Date(date);
//     day.setDate(date.getDate() + i);
//     days.push({
//       date: day.toISOString().split("T")[0] || "",
//       label: day.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" }),
//     });
//   }
//   return days;
// };

// // Utility function to generate week options (past 4 weeks, current, future 4 weeks)
// const getWeekOptions = (): { startDate: Date; label: string }[] => {
//   const options: { startDate: Date; label: string }[] = [];
//   const today = new Date();
//   today.setHours(0, 0, 0, 0);

//   // Start from Monday of the week
//   const getMonday = (date: Date): Date => {
//     const d = new Date(date);
//     const day = d.getDay();
//     const diff = day === 0 ? -6 : 1 - day; // Adjust to Monday
//     d.setDate(d.getDate() + diff);
//     return d;
//   };

//   // Generate 9 weeks: 4 past, current, 4 future
//   for (let i = -4; i <= 4; i++) {
//     const weekStart = new Date(today);
//     weekStart.setDate(today.getDate() + i * 7);
//     const monday = getMonday(weekStart);
//     const sunday = new Date(monday);
//     sunday.setDate(monday.getDate() + 6);

//     const formatDate = (d: Date) =>
//       d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });

//     options.push({
//       startDate: monday,
//       label: `${formatDate(monday)} - ${formatDate(sunday)}`,
//     });
//   }

//   return options.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
// };

// const mealTypes: string[] = ["Dîner"];

// const getInputClasses = (): string =>
//   "mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors";

// // DishCard Component
// interface DishCardProps {
//   dish: Dish;
//   categoryName: string;
//   isDragging?: boolean;
//   size?: "normal" | "small";
//   showGrip?: boolean;
// }

// const DishCard: React.FC<DishCardProps> = ({
//   dish,
//   categoryName,
//   isDragging = false,
//   size = "normal",
//   showGrip = false,
// }) => {
//   return (
//     <div
//       className={`${
//         size === "normal" ? "p-2 space-x-2" : "p-1.5 space-x-1.5"
//       } bg-white border ${
//         isDragging ? "border-red-300" : "border-gray-200"
//       } rounded-lg shadow-sm ${
//         isDragging ? "shadow-md" : "hover:shadow-md"
//       } flex items-center ${showGrip ? "cursor-grab active:cursor-grabbing" : ""}`}
//     >
//       {showGrip && (
//         <div className="flex items-center text-gray-400 hover:text-gray-600 pr-1">
//           <GripVertical size={size === "normal" ? 16 : 12} />
//         </div>
//       )}
//       {dish.imageUrl ? (
//         <img
//           src={dish.imageUrl}
//           alt={dish.name}
//           className={`${
//             size === "normal" ? "w-10 h-10" : "w-6 h-6"
//           } rounded-md object-cover`}
//         />
//       ) : (
//         <div
//           className={`${
//             size === "normal" ? "w-10 h-10" : "w-6 h-6"
//           } bg-red-50 rounded-md flex items-center justify-center text-red-600 text-sm`}
//         >
//           🍽️
//         </div>
//       )}
//       <div>
//         <h4
//           className={`font-medium text-gray-800 ${
//             size === "small" ? "text-xs" : "text-sm"
//           }`}
//         >
//           {dish.name}
//         </h4>
//         <div className="flex items-center gap-1.5">
//           <span
//             className={`text-gray-600 ${
//               size === "normal" ? "text-xs" : "text-[10px]"
//             }`}
//           >
//             {dish.price.toFixed(2)} XOF
//           </span>
//           <span
//             className={`${
//               size === "normal" ? "text-xs" : "text-[10px]"
//             } bg-gray-100 text-gray-800 rounded px-1.5 py-0.5`}
//           >
//             {categoryName}
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// };

// // SortableDish Component
// interface SortableDishProps {
//   dish: Dish;
//   categoryName: string;
// }

// const SortableDish: React.FC<SortableDishProps> = ({ dish, categoryName }) => {
//   const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
//     useSortable({
//       id: `dish-${dish.id}`,
//       data: {
//         type: "dish",
//         dish,
//         categoryName,
//       } as DragData,
//     });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//     opacity: isDragging ? 0.5 : 1,
//   };

//   return (
//     <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
//       <DishCard dish={dish} categoryName={categoryName} isDragging={isDragging} showGrip={true} />
//     </div>
//   );
// };

// // CalendarDish Component
// interface CalendarDishProps {
//   dish: Dish;
//   categoryName: string;
//   dishId: string;
//   cellId: string;
//   onRemove: (dishId: string) => void;
// }

// const CalendarDish: React.FC<CalendarDishProps> = ({
//   dish,
//   categoryName,
//   dishId,
//   cellId,
//   onRemove,
// }) => {
//   const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
//     useSortable({
//       id: `calendar-${dishId}`,
//       data: {
//         type: "calendarDish",
//         dish,
//         dishId,
//         cellId,
//         categoryName,
//       } as DragData,
//     });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//     opacity: isDragging ? 0.5 : 1,
//   };

//   return (
//     <div
//       ref={setNodeRef}
//       style={style}
//       {...attributes}
//       {...listeners}
//       className="flex items-center justify-between bg-white p-1.5 rounded-md shadow-sm hover:shadow mb-1"
//     >
//       <div className="flex items-center gap-1.5">
//         {dish.imageUrl ? (
//           <img
//             src={dish.imageUrl}
//             alt={dish.name}
//             className="w-6 h-6 rounded object-cover"
//           />
//         ) : (
//           <div className="w-6 h-6 bg-red-50 rounded flex items-center justify-center text-red-600 text-sm">
//             🍽️
//           </div>
//         )}
//         <span className="text-xs font-medium text-gray-800">{dish.name}</span>
//       </div>
//       <button
//         onClick={(e) => {
//           e.stopPropagation();
//           onRemove(dishId);
//         }}
//         className="text-gray-500 hover:text-red-600"
//         aria-label={`Retirer ${dish.name}`}
//       >
//         <Trash2 size={12} />
//       </button>
//     </div>
//   );
// };

// // DroppableCell Component
// interface DroppableCellProps {
//   id: string;
//   dishIds: string[];
//   dishes: Dish[];
//   categories: Category[];
//   onRemoveDish: (dishId: string) => void;
//   isActiveTarget?: boolean;
//   isHovered?: boolean;
// }

// const DroppableCell: React.FC<DroppableCellProps> = ({
//   id,
//   dishIds,
//   dishes,
//   categories,
//   onRemoveDish,
//   isActiveTarget = false,
//   isHovered = false,
// }) => {
//   const { setNodeRef } = useSortable({
//     id,
//     data: {
//       type: "cell",
//       id,
//     } as DragData,
//   });

//   const [date] = id.split("|");
//   const isPast = new Date(date as string) < new Date();

//   return (
//     <div
//       ref={setNodeRef}
//       className={`relative bg-gray-50 rounded-lg p-2 h-[300px] flex flex-col gap-1 border-2 transition-all duration-200 overflow-y-auto
//                  ${
//                    isActiveTarget
//                      ? "border-red-400 bg-red-50"
//                      : isHovered
//                      ? "border-red-300 bg-red-100"
//                      : isPast
//                      ? "border-gray-300 bg-gray-100 opacity-75"
//                      : "border-dashed border-gray-200 hover:border-red-300"
//                  }`}
//     >
//       <div className="absolute top-1 right-1 bg-red-600 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center">
//         {dishIds.length}
//       </div>
//       {dishIds.length === 0 ? (
//         <div className="flex-1 flex items-center justify-center">
//           <span className="text-gray-400 text-xs">Déposer ici</span>
//         </div>
//       ) : (
//         dishIds.map((dishId) => {
//           const dish = dishes.find((d) => d.id === dishId);
//           if (!dish) return null;
//           const categoryName =
//             categories.find((c) => c.id === dish.categoryId)?.name || "Non catégorisé";
//           return (
//             <CalendarDish
//               key={dishId}
//               dish={dish}
//               dishId={dishId}
//               cellId={id}
//               categoryName={categoryName}
//               onRemove={onRemoveDish}
//             />
//           );
//         })
//       )}
//     </div>
//   );
// };

// // Main DishSelectorModal Component
// export const DishSelectorModal: React.FC<DishSelectorModalProps> = ({
//   isOpen,
//   onClose,
//   menuName,
//   filteredDishes,
//   categories,
//   addDishesToMenu,
//   dishSearchTerm,
//   setDishSearchTerm,
//   weekStartDate,
//   existingDishes = [],
//   onWeekChange,
// }) => {
//   const [assignments, setAssignments] = useState<DishAssignment[]>(existingDishes);
//   const [activeDrag, setActiveDrag] = useState<DragData | null>(null);
//   const [activeCell, setActiveCell] = useState<string | null>(null);
//   const [activeHoverCell, setActiveHoverCell] = useState<string | null>(null);
//   const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(
//     weekStartDate instanceof Date
//       ? weekStartDate
//       : "seconds" in (weekStartDate || {})
//       ? new Date(weekStartDate!.seconds * 1000)
//       : new Date()
//   );

//   // Update assignments when modal opens or existingDishes changes
//   useEffect(() => {
//     if (isOpen) {
//       setAssignments(existingDishes);
//     }
//   }, [isOpen, existingDishes]);

//   // Notify parent of week change
//   useEffect(() => {
//     if (onWeekChange) {
//       onWeekChange(selectedWeekStart);
//     }
//   }, [selectedWeekStart, onWeekChange]);

//   const weekDays = useMemo(() => getWeekDays(selectedWeekStart), [selectedWeekStart]);
//   const weekOptions = useMemo(() => getWeekOptions(), []);

//   const sensors = useSensors(
//     useSensor(PointerSensor, {
//       activationConstraint: { distance: 5 },
//     })
//   );

//   const handleDragStart = (event: DragStartEvent) => {
//     const { active } = event;
//     const { data } = active;

//     if (data.current) {
//       setActiveDrag(data.current as DragData);
//       if (data.current["type"] === "calendarDish") {
//         setActiveCell(data.current["cellId"]);
//       }
//     }
//   };

//   const handleDragOver = (event: DragOverEvent) => {
//     const { over } = event;
//     if (over && over.data.current?.["type"] === "cell") {
//       setActiveHoverCell(over.id.toString());
//     } else {
//       setActiveHoverCell(null);
//     }
//   };

//   const handleDragEnd = (event: DragEndEvent) => {
//     const { active, over } = event;
//     setActiveDrag(null);
//     setActiveCell(null);
//     setActiveHoverCell(null);

//     if (!over || !over.id) return;

//     const activeData = active.data.current as DragData;
//     const overData = over.data.current as DragData;

//     if (!activeData || !overData) return;

//     // Case 1: Dragging from dish list to calendar cell
//     if (activeData.type === "dish" && overData.type === "cell") {
//       const dishId = activeData.dish!.id;
//       const overId = overData.id!;

//       if (!overId.includes("|")) return;

//       const [date, mealType] = overId.split("|");
//       if (!date || !mealType) return;

//       setAssignments((prev) => {
//         const existingAssignment = prev.find(
//           (a) => a.date === date && a.mealType === mealType
//         );
//         if (existingAssignment) {
//           if (existingAssignment.dishIds.includes(dishId)) {
//             message.error("Ce plat est déjà assigné à cette cellule.");
//             return prev;
//           }
//           return prev.map((a) =>
//             a.date === date && a.mealType === mealType
//               ? { ...a, dishIds: [...a.dishIds, dishId] }
//               : a
//           );
//         }
//         return [...prev, { date, mealType, dishIds: [dishId] }];
//       });
//     }

//     // Case 2: Dragging from one calendar cell to another
//     else if (activeData.type === "calendarDish" && overData.type === "cell") {
//       const dishId = activeData.dishId!;
//       const sourceId = activeData.cellId!;
//       const targetId = overData.id!;

//       if (sourceId === targetId) return;

//       if (!sourceId.includes("|") || !targetId.includes("|")) return;

//       const [sourceDate, sourceMealType] = sourceId.split("|");
//       const [targetDate, targetMealType] = targetId.split("|");

//       if (!sourceDate || !sourceMealType || !targetDate || !targetMealType) return;

//       const targetAssignment = assignments.find(
//         (a) => a.date === targetDate && a.mealType === targetMealType
//       );
//       if (targetAssignment && targetAssignment.dishIds.includes(dishId)) {
//         message.error("Ce plat est déjà assigné à cette cellule.");
//         return;
//       }

//       setAssignments((prev) => {
//         const updatedAssignments = prev
//           .map((a) => {
//             if (a.date === sourceDate && a.mealType === sourceMealType) {
//               return {
//                 ...a,
//                 dishIds: a.dishIds.filter((id) => id !== dishId),
//               };
//             }
//             return a;
//           })
//           .filter((a) => a.dishIds.length > 0);

//         const targetAssignment = updatedAssignments.find(
//           (a) => a.date === targetDate && a.mealType === targetMealType
//         );

//         if (targetAssignment) {
//           return updatedAssignments.map((a) =>
//             a.date === targetDate && a.mealType === targetMealType
//               ? { ...a, dishIds: [...a.dishIds, dishId] }
//               : a
//           );
//         } else {
//           return [
//             ...updatedAssignments,
//             { date: targetDate, mealType: targetMealType, dishIds: [dishId] },
//           ];
//         }
//       });
//     }
//   };

//   const handleRemoveDish = (date: string, mealType: string, dishId: string) => {
//     setAssignments((prev) =>
//       prev
//         .map((a) =>
//           a.date === date && a.mealType === mealType
//             ? { ...a, dishIds: a.dishIds.filter((id) => id !== dishId) }
//             : a
//         )
//         .filter((a) => a.dishIds.length > 0)
//     );
//   };

//   const handleSave = () => {
//     if (assignments.length === 0) {
//       message.error("Aucun plat assigné.");
//       return;
//     }
//     addDishesToMenu(assignments);
//     onClose();
//   };

//   const handleWeekChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const selectedDate = new Date(e.target.value);
//     if (!isNaN(selectedDate.getTime())) {
//       setSelectedWeekStart(selectedDate);
//     }
//   };

//   const filteredDishItems = useMemo<DishItem[]>(() => {
//     return filteredDishes.map((dish) => ({
//       id: `dish-${dish.id}`,
//       dish,
//       categoryName:
//         categories.find((c) => c.id === dish.categoryId)?.name || "Non catégorisé",
//     }));
//   }, [filteredDishes, categories]);

//   const renderDragOverlay = () => {
//     if (!activeDrag) return null;

//     if (activeDrag.type === "dish") {
//       return (
//         <DishCard
//           dish={activeDrag.dish!}
//           categoryName={activeDrag.categoryName!}
//           isDragging={true}
//         />
//       );
//     } else if (activeDrag.type === "calendarDish") {
//       return (
//         <DishCard
//           dish={activeDrag.dish!}
//           categoryName={activeDrag.categoryName!}
//           isDragging={true}
//           size="small"
//         />
//       );
//     }

//     return null;
//   };

//   return (
//     <Modal
//       open={isOpen}
//       onCancel={onClose}
//       footer={null}
//       centered
//       width={"90%"}
//       className="rounded-lg"
//       bodyStyle={{ padding: "24px", maxHeight: "90vh", overflowY: "auto" }}
//       styles={{
//         mask: { backgroundColor: "rgba(0, 0, 0, 0.5)" },
//         content: {
//           backgroundColor: "#fff",
//           borderRadius: "8px",
//           boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
//         },
//       }}
//     >
//       <DndContext
//         sensors={sensors}
//         collisionDetection={closestCenter}
//         onDragStart={handleDragStart}
//         onDragOver={handleDragOver}
//         onDragEnd={handleDragEnd}
//       >
//         <h2 className="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b flex items-center gap-2">
//           <span>Planifier les plats pour "{menuName}"</span>
//         </h2>

//         <div className="flex items-center mb-6 bg-blue-50 p-3 rounded-lg">
//           <div className="mr-3 text-blue-500">
//             <ArrowLeftRight size={20} />
//           </div>
//           <p className="text-blue-700 text-sm">
//             Glissez les plats vers le calendrier pour les assigner et entre les cases pour les déplacer.
//           </p>
//         </div>

//         {/* Week Selector */}
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Sélectionner la semaine
//           </label>
//           <select
//             value={selectedWeekStart.toISOString()}
//             onChange={handleWeekChange}
//             className={getInputClasses()}
//           >
//             {weekOptions.map((option) => (
//               <option key={option.startDate.toISOString()} value={option.startDate.toISOString()}>
//                 {option.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Search */}
//         <div className="grid gap-4 mb-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Rechercher un plat
//             </label>
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Rechercher un plat..."
//                 value={dishSearchTerm}
//                 onChange={(e) => setDishSearchTerm(e.target.value)}
//                 className={getInputClasses()}
//               />
//               <Search
//                 size={18}
//                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Dish List */}
//         <div className="bg-gray-50 p-4 rounded-lg mb-6">
//           <h3 className="text-md font-medium text-gray-700 mb-3">Plats disponibles</h3>
//           <div className="max-h-[200px] overflow-y-auto">
//             <SortableContext
//               items={filteredDishItems.map((item) => item.id)}
//               strategy={verticalListSortingStrategy}
//             >
//               {filteredDishItems.length > 0 ? (
//                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
//                   {filteredDishItems.map((item) => (
//                     <SortableDish
//                       key={item.id}
//                       dish={item.dish}
//                       categoryName={item.categoryName}
//                     />
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-gray-200">
//                   <p className="text-lg font-medium">Aucun plat trouvé</p>
//                   <p className="text-sm mt-2">
//                     Essayez de modifier votre recherche ou créez de nouveaux plats
//                   </p>
//                 </div>
//               )}
//             </SortableContext>
//           </div>
//         </div>

//         {/* Calendar */}
//         <div className="bg-white p-4 rounded-lg shadow-sm overflow-x-auto">
//           <div className="flex justify-between items-center mb-3">
//             <h3 className="text-md font-medium text-gray-700">Calendrier des repas</h3>
//             <button
//               onClick={() => {
//                 Modal.confirm({
//                   title: "Supprimer tous les plats de la semaine",
//                   content: "Êtes-vous sûr de vouloir supprimer tous les plats assignés pour cette semaine ?",
//                   onOk: () => {
//                     setAssignments([]);
//                     message.success("Tous les plats de la semaine ont été supprimés.");
//                   },
//                 });
//               }}
//               className="text-red-600 hover:text-red-800 text-sm flex items-center gap-1"
//             >
//               <Trash2 size={16} />
//               Supprimer toute la semaine
//             </button>
//           </div>
//           <table className="w-full min-w-max">
//             <thead>
//               <tr className="border-b">
//                 <th className="py-2 px-4 text-left font-medium text-gray-600"></th>
//                 {weekDays.map((day) => (
//                   <th
//                     key={day.date}
//                     className="py-2 px-4 text-center font-medium text-gray-600 capitalize w-1/7"
//                   >
//                     <div className="flex flex-col">
//                       <span className="font-bold">{day.label.split(" ")[0]}</span>
//                       <span className="text-xs">{day.label.split(" ")[1]}</span>
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {mealTypes.map((mealType) => (
//                 <tr key={mealType} className="border-b">
//                   <td className="py-3 px-4 font-medium text-gray-600 whitespace-nowrap">
//                     {mealType}
//                   </td>
//                   {weekDays.map((day) => {
//                     const cellId = `${day.date}|${mealType}`;
//                     const cellDishes =
//                       assignments.find(
//                         (a) => a.date === day.date && a.mealType === mealType
//                       )?.dishIds || [];
//                     return (
//                       <td key={cellId} className="py-2 px-2">
//                         <DroppableCell
//                           id={cellId}
//                           dishIds={cellDishes}
//                           dishes={filteredDishes}
//                           categories={categories}
//                           onRemoveDish={(dishId) =>
//                             handleRemoveDish(day.date, mealType, dishId)
//                           }
//                           isActiveTarget={activeCell !== cellId && cellId === activeCell}
//                           isHovered={cellId === activeHoverCell}
//                         />
//                       </td>
//                     );
//                   })}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         {/* Actions */}
//         <div className="flex justify-end space-x-3 pt-4 mt-4 border-t border-gray-100">
//           <motion.button
//             className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
//             whileHover={{ scale: 1.02 }}
//             whileTap={{ scale: 0.98 }}
//             onClick={onClose}
//           >
//             Annuler
//           </motion.button>
//           <motion.button
//             className={`px-6 py-2 ${
//               assignments.length === 0
//                 ? "bg-red-300 cursor-not-allowed"
//                 : "bg-red-600 hover:bg-red-700"
//             } text-white rounded-lg flex items-center transition-colors`}
//             whileHover={assignments.length > 0 ? { scale: 1.02 } : {}}
//             whileTap={assignments.length > 0 ? { scale: 0.98 } : {}}
//             onClick={handleSave}
//             disabled={assignments.length === 0}
//           >
//             Enregistrer
//           </motion.button>
//         </div>

//         <DragOverlay>{renderDragOverlay()}</DragOverlay>
//       </DndContext>
//     </Modal>
//   );
// };