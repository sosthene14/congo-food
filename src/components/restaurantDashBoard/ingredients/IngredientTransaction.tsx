// import { useEffect, useState } from "react";
// import { useIngredientStore } from "../../../store/ingredientsStore";
// import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
// import { db } from "../../../config/firebaseConfig";
// import { InventoryTransaction, InventoryUnit, Option } from '../../../common/inventory';
// import { format } from "date-fns";
// import { fr } from "date-fns/locale";
// import { DatePicker, Input, Table } from "antd";
// import Select, { ActionMeta, GroupBase, PropsValue, SingleValue } from "react-select";
// import { motion } from 'framer-motion';
// import { Search, Download } from "lucide-react";
// import dayjs, { Dayjs } from "dayjs";
// import Papa from "papaparse";
// import {jsPDF} from "jspdf";
// import "jspdf-autotable";
// import { logo } from "../../../assets/images/image";
// import { applyPlugin } from 'jspdf-autotable';
// import { firebaseTimestampToDate } from "../../../common/utils";
// applyPlugin(jsPDF)

// const transactionTypeOptions = [
//   { value: "all", label: "Tous" },
//   { value: "in", label: "Entrée" },
//   { value: "out", label: "Sortie" },
// ];

// const unitOptions = [
//   { value: InventoryUnit.GRAM, label: "Gramme (g)" },
//   { value: InventoryUnit.KILOGRAM, label: "Kilogramme (kg)" },
//   { value: InventoryUnit.LITER, label: "Litre (l)" },
//   { value: InventoryUnit.MILLILITER, label: "Millilitre (ml)" },
//   { value: InventoryUnit.PIECE, label: "Pièce" },
//   { value: InventoryUnit.BOX, label: "Boîte" },
//   { value: InventoryUnit.PACKET, label: "Paquet" },
// ];

// interface ExtendedTransaction extends InventoryTransaction {
//   itemName: string;
//   performedAt: Date;
//   unit?: InventoryUnit;
// }

// const { RangePicker } = DatePicker;

// export const TransactionHistory = () => {
//   const { ingredients } = useIngredientStore();
//   const [transactions, setTransactions] = useState<ExtendedTransaction[]>([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [transactionType, setTransactionType] = useState<"all" | "in" | "out">("all");
//   const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
//     dayjs().subtract(7, 'day'),
//     dayjs(),
//   ]);

//   useEffect(() => {
//     const q = query(
//       collection(db, "inventoryTransactions"),
//       orderBy("performedAt", "desc")
//     );
  
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       const fetchedTransactions: ExtendedTransaction[] = snapshot.docs.map((doc) => {
//         const data = doc.data() as InventoryTransaction;
//         const item = ingredients.find((ing) => ing.id === data.itemId);
  
//         let performedAt: Date | null = null;
//         if (data.performedAt) {
//           if (typeof data.performedAt === 'object' && 'toDate' in data.performedAt && typeof data.performedAt.toDate === 'function') {
//             performedAt = data.performedAt.toDate();
//           } else {
//             performedAt = firebaseTimestampToDate(data.performedAt);
//           }
//         }
  
//         return {
//           ...data,
//           id: doc.id,
//           itemName: item?.name || "Inconnu",
//           performedAt: performedAt || new Date(), // Fallback to current date if invalid
//           unit: item?.unit,
//         };
//       }) as ExtendedTransaction[];
  
//       setTransactions(fetchedTransactions);
//     });
  
//     return () => unsubscribe();
//   }, [ingredients]);
  

//   const filteredTransactions = transactions.filter((transaction) => {
//     const matchesSearch =
//       transaction.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       transaction.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       (transaction.relatedOrderId &&
//         transaction.relatedOrderId.toLowerCase().includes(searchQuery.toLowerCase()));
//     const matchesType = transactionType === "all" || transaction.type === transactionType;
//     const matchesDate =
//       dateRange[0] && dateRange[1]
//         ? dayjs(transaction.performedAt).isAfter(dateRange[0].startOf('day')) &&
//           dayjs(transaction.performedAt).isBefore(dateRange[1].endOf('day'))
//         : true;
//     return matchesSearch && matchesType && matchesDate;
//   });

//   const handleTransactionTypeChange = (
//     newValue: SingleValue<Option<"all" | "in" | "out">>,
//     _actionMeta: ActionMeta<Option<"all" | "in" | "out">>
//   ) => {
//     const type = newValue ? newValue.value : "all";
//     setTransactionType(type);
//   };

//   const exportToCSV = () => {
//     try {
//       if (filteredTransactions.length === 0) {
//         console.warn("No transactions to export to CSV");
//         return;
//       }

//       const csvData = filteredTransactions.map((t) => ({
//         Article: t.itemName,
//         Quantité: t.quantity >= 0 ? `+${t.quantity}` : t.quantity,
//         Unité: t.unit ? unitOptions.find((opt) => opt.value === t.unit)?.label || t.unit : "-",
//         Type: t.type === "in" ? "Entrée" : "Sortie",
//         Raison: t.reason,
//         Commande: t.relatedOrderId || "-",
//         "Effectué par": t.performedBy,
//         Date: format(t.performedAt, "dd MMM yyyy HH:mm", { locale: fr }),
//       }));


//       const csv = Papa.unparse(csvData, {
//         header: true,
//         delimiter: ";", // Use semicolon for better compatibility with French Excel
//       });

//       // Add UTF-8 BOM for proper encoding in Excel
//       const bom = "\uFEFF";
//       const csvWithBom = bom + csv;


//       const blob = new Blob([csvWithBom], { type: "text/csv;charset=utf-8;" });
//       const link = document.createElement("a");
//       link.href = URL.createObjectURL(blob);
//       link.download = `historique_transactions_${format(new Date(), "yyyy-MM-dd")}.csv`;
//       link.click();

//       // Delay revocation to ensure download completes
//       setTimeout(() => {
//         URL.revokeObjectURL(link.href);
//       }, 100);
//     } catch (error) {
//       console.error("Error exporting to CSV:", error);
//     }
//   };

//   const exportToPDF = () => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();
//     const margin = 10;
//     let yOffset = 10;

//     // Add logo
//     const logoWidth = 40;
//     const logoHeight = 20;
//     doc.addImage(logo, "PNG", (pageWidth - logoWidth) / 2, yOffset, logoWidth, logoHeight);
//     yOffset += logoHeight + 10;

//     // Add title
//     doc.setFontSize(16);
//     doc.setFont("helvetica", "bold");
//     doc.text("Historique des Transactions", pageWidth / 2, yOffset, { align: "center" });
//     yOffset += 10;

//     // Add date range and export timestamp
//     doc.setFontSize(10);
//     doc.setFont("helvetica", "normal");
//     const dateRangeText = dateRange[0] && dateRange[1]
//       ? `Période: ${format(dateRange[0].toDate(), "dd MMM yyyy", { locale: fr })} - ${format(dateRange[1].toDate(), "dd MMM yyyy", { locale: fr })}`
//       : "Période: Toutes les dates";
//     doc.text(dateRangeText, pageWidth / 2, yOffset, { align: "center" });
//     yOffset += 5;
//     doc.text(`Exporté le: ${format(new Date(), "dd MMM yyyy HH:mm", { locale: fr })}`, pageWidth / 2, yOffset, { align: "center" });
//     yOffset += 10;

//     // Add table
//     (doc as any).autoTable({
//       startY: yOffset,
//       head: [["Article", "Quantité", "Unité", "Type", "Raison", "Commande", "Effectué par", "Date"]],
//       body: filteredTransactions.map((t) => [
//         t.itemName,
//         t.quantity >= 0 ? `+${t.quantity}` : t.quantity,
//         t.unit ? unitOptions.find((opt) => opt.value === t.unit)?.label || t.unit : "-",
//         t.type === "in" ? "Entrée" : "Sortie",
//         t.reason,
//         t.relatedOrderId || "-",
//         t.performedBy,
//         format(t.performedAt, "dd MMM yyyy HH:mm", { locale: fr }),
//       ]),
//       styles: {
//         fontSize: 9,
//         cellPadding: 2,
//         overflow: "linebreak",
//       },
//       headStyles: {
//         fillColor: [239, 68, 68], // Red (#ef4444)
//         textColor: [255, 255, 255], // White
//         fontStyle: "bold",
//       },
//       alternateRowStyles: {
//         fillColor: [245, 245, 245], // Light gray
//       },
//       margin: { top: yOffset, left: margin, right: margin },
//       columnStyles: {
//         0: { cellWidth: 30 }, // Article
//         1: { cellWidth: 20 }, // Quantité
//         2: { cellWidth: 25 }, // Unité
//         3: { cellWidth: 20 }, // Type
//         4: { cellWidth: 30 }, // Raison
//         5: { cellWidth: 20 }, // Commande
//         6: { cellWidth: 25 }, // Effectué par
//         7: { cellWidth: 25 }, // Date
//       },
//     });

//     doc.save(`historique_transactions_${format(new Date(), "yyyy-MM-dd")}.pdf`);
//   };

//   const columns = [
//     {
//       title: "Article",
//       dataIndex: "itemName",
//       key: "itemName",
//       sorter: (a: ExtendedTransaction, b: ExtendedTransaction) =>
//         a.itemName.localeCompare(b.itemName),
//     },
//     {
//       title: "Quantité",
//       dataIndex: "quantity",
//       key: "quantity",
//       sorter: (a: ExtendedTransaction, b: ExtendedTransaction) => a.quantity - b.quantity,
//       render: (quantity: number) => (
//         <span className={quantity >= 0 ? "text-green-600" : "text-red-600"}>
//           {quantity >= 0 ? `+${quantity}` : quantity}
//         </span>
//       ),
//     },
//     {
//       title: "Unité",
//       dataIndex: "unit",
//       key: "unit",
//       sorter: (a: ExtendedTransaction, b: ExtendedTransaction) =>
//         (a.unit || '').localeCompare(b.unit || ''),
//       render: (unit: InventoryUnit | undefined) =>
//         unit ? unitOptions.find((opt) => opt.value === unit)?.label || unit : "-",
//     },
//     {
//       title: "Type",
//       dataIndex: "type",
//       key: "type",
//       sorter: (a: ExtendedTransaction, b: ExtendedTransaction) =>
//         a.type.localeCompare(b.type),
//       render: (type: string) => (type === "in" ? "Entrée" : "Sortie"),
//     },
//     {
//       title: "Raison",
//       dataIndex: "reason",
//       key: "reason",
//     },
//     {
//       title: "Commande",
//       dataIndex: "relatedOrderId",
//       key: "relatedOrderId",
//       render: (relatedOrderId: string) => relatedOrderId || "-",
//     },
//     {
//       title: "Effectué par",
//       dataIndex: "performedBy",
//       key: "performedBy",
//     },
//     {
//       title: "Date",
//       dataIndex: "performedAt",
//       key: "performedAt",
//       sorter: (a: ExtendedTransaction, b: ExtendedTransaction) =>
//         a.performedAt.getTime() - b.performedAt.getTime(),
//       render: (performedAt: Date) =>
//         format(performedAt, "dd MMM yyyy HH:mm", { locale: fr }),
//     },
//   ];

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="bg-white rounded-lg p-6"
//     >
//       <div className="flex justify-between items-center mb-4">
//         <h3 className="text-lg font-medium text-gray-800">Historique des transactions</h3>
//         <div className="flex space-x-2">
//           <motion.button
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//             onClick={exportToCSV}
//             disabled={filteredTransactions.length === 0}
//             className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//               filteredTransactions.length === 0
//                 ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                 : "bg-gray-100 text-gray-700 hover:bg-red-500 hover:text-white"
//             }`}
//           >
//             <Download size={16} className="mr-2" />
//             Exporter CSV
//           </motion.button>
//           <motion.button
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.95 }}
//             onClick={exportToPDF}
//             disabled={filteredTransactions.length === 0}
//             className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//               filteredTransactions.length === 0
//                 ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                 : "bg-gray-100 text-gray-700 hover:bg-red-500 hover:text-white"
//             }`}
//           >
//             <Download size={16} className="mr-2" />
//             Exporter PDF
//           </motion.button>
//         </div>
//       </div>
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//         <div>
//           <Input
//             placeholder="Rechercher par article, raison ou commande..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             prefix={<Search size={18} className="text-gray-400" />}
//           />
//         </div>
//         <div>
//           <Select
//             options={transactionTypeOptions as unknown as GroupBase<Option<"all" | "in" | "out">>[]}
//             value={transactionTypeOptions.find((opt) => opt.value === transactionType) as PropsValue<Option<"all" | "in" | "out">>}
//             onChange={handleTransactionTypeChange}
//             styles={{
//               control: (provided) => ({
//                 ...provided,
//                 borderColor: "#d1d5db",
//                 borderRadius: "0.5rem",
//                 padding: "0.25rem",
//                 boxShadow: "none",
//                 "&:hover": { borderColor: "#ef4444" },
//               }),
//               option: (provided, state) => ({
//                 ...provided,
//                 backgroundColor: state.isSelected
//                   ? "#ef4444"
//                   : state.isFocused
//                   ? "#f3f4f6"
//                   : "white",
//                 color: state.isSelected ? "white" : "#1f2937",
//                 "&:hover": { backgroundColor: "#f3f4f6" },
//               }),
//             }}
//             placeholder="Type de transaction"
//             isSearchable={false}
//           />
//         </div>
//         <div>
//           <RangePicker
//             value={dateRange}
//             onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
//             format="DD MMM YYYY"
//             className="w-full"
//           />
//         </div>
//       </div>
//       <Table
//         dataSource={filteredTransactions}
//         columns={columns}
//         rowKey="id"
//         pagination={{ pageSize: 10 }}
//         locale={{ emptyText: "Aucune transaction trouvée" }}
//       />
//     </motion.div>
//   );
// };