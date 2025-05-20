import { useState, useMemo, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, AlertTriangle, SlidersHorizontal, BarChart3, ChevronRight, ChevronLeft, Grid, List, X, Plus, BarChart, ListIcon } from "lucide-react";
import ReactPaginate from "react-paginate";
import { DishItem, MappedDish } from "./DishItem";
import { AddDishModal } from "./AddDishModal";
import { DishStats } from "./DishStats";
import { Switch, Transition } from "@headlessui/react";
import Select, { ActionMeta, SingleValue } from "react-select";
import { useDishStore } from "../../../store/useDishStore";
import { useCategoryStore } from "../../../store/useCategoryStore";
import NoResultsFound from "./NoDIshFound";

// Typage des options de disponibilité
interface AvailabilityOption {
  value: "all" | "available" | "unavailable";
  label: string;
}

const availabilityOptions: AvailabilityOption[] = [
  { value: "all", label: "Tous" },
  { value: "available", label: "Disponible" },
  { value: "unavailable", label: "Indisponible" },
];

export const DishManagement = () => {
  const [isAddDishOpen, setIsAddDishOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<string>("name-asc");
  const [showCharts, setShowCharts] = useState(false);
  const [selectedAvailability, setSelectedAvailability] = useState<"all" | "available" | "unavailable">("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  const { dishes } = useDishStore();
  const { categories } = useCategoryStore();

  // Filtrage et tri des plats
  const filteredAndSortedDishes = useMemo(() => {
    let result = dishes;
console.log(result)
    // Filtre par catégorie
    if (selectedCategory) {
      result = result.filter((dish) => dish.categoryId === selectedCategory);
    }

    // Filtre par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (dish) =>
          dish.name.toLowerCase().includes(query) ||
          dish.description.toLowerCase().includes(query)
      );
    }

    // Filtre par disponibilité
    if (selectedAvailability !== "all") {
      result = result.filter((dish) =>
        selectedAvailability === "available" ? dish.isAvailable : !dish.isAvailable
      );
    }

    // Tri
    return [...result].sort((a, b) => {
      const [field, direction] = sortOption.split("-");
      const modifier = direction === "asc" ? 1 : -1;

      switch (field) {
        case "name":
          return modifier * a.name.localeCompare(b.name);
        case "price":
          return modifier * (a.price - b.price);
        case "popularity":
          return modifier * ((a.orderCount || 0) - (b.orderCount || 0));
        default:
          return 0;
      }
    });
  }, [dishes, selectedCategory, searchQuery, sortOption, selectedAvailability]);

  // Compteur des filtres actifs
  const activeFilterCount = [
    selectedCategory !== null,
    searchQuery.trim() !== "",
    sortOption !== "name-asc",
    selectedAvailability !== "all",
  ].filter(Boolean).length;

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedDishes.length / itemsPerPage);
  const displayedDishes = filteredAndSortedDishes.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(0);
  };

  const handleAvailabilityChange = (
    newValue: SingleValue<AvailabilityOption>,
    _actionMeta: ActionMeta<AvailabilityOption>
  ) => {
    setSelectedAvailability(newValue ? newValue.value : "all");
    setCurrentPage(0);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const customSelectStyles = {
    control: (provided: any) => ({
      ...provided,
      borderColor: "#d1d5db",
      borderRadius: "0.5rem",
      padding: "0.25rem",
      boxShadow: "none",
      "&:hover": { borderColor: "#ef4444" },
      "&:focus": { borderColor: "#ef4444", boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.5)" },
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
      color: state.isSelected ? "white" : "#1f2937",
      "&:hover": { backgroundColor: "#f3f4f6" },
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: "0.5rem",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: "#1f2937",
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: "#9ca3af",
    }),
  };

   const categoryData = useMemo(() => {
      return categories
        .map((category) => {
          const categoryDishes = dishes.filter((dish) => dish.categoryId === category.id);
          return {
            name: category.name,
            dishCount: categoryDishes.length,
            unit: "plats",
          };
        })
        .filter((category) => category.dishCount > 0); // Filtrer les catégories avec 0 plat
    }, [dishes, categories]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 p-0 md:p-6 w-full mx-auto"
    >
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Gestion des plats
        </h1>
        
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <p className="text-lg text-blue-800">
            {dishes.length} plats dans {categoryData.length} catégories
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3 mb-6">
          <button 
            onClick={() => setShowCharts(false)}
            className={`flex cursor-pointer items-center px-4 py-2 rounded-lg transition-colors ${!showCharts ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            title="Liste des plats"
          >
            <ListIcon className="mr-2 h-5 w-5" />
            Liste des plats
          </button>
          
          <button 
            onClick={() => setShowCharts(true)}
            className={`flex cursor-pointer items-center px-4 py-2 rounded-lg transition-colors ${showCharts ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            title="Statistiques"
          >
            <BarChart className="mr-2 h-5 w-5" />
            Statistiques
          </button>
          
          <button 
            onClick={() => setIsAddDishOpen(true)}
            className="ml-auto flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Plus className="mr-1 h-5 w-5" />
            Ajouter un plat
          </button>
        </div>
        
   
      </div>

      <FilterPanel
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortOption={sortOption}
        setSortOption={setSortOption}
        selectedAvailability={selectedAvailability}
        handleAvailabilityChange={handleAvailabilityChange}
        viewMode={viewMode}
        setViewMode={setViewMode}
        availabilityOptions={availabilityOptions}
      />

      {dishes.length > 0 ? (
        <div className="flex justify-between gap-4 w-full">
          <motion.div
            className={`space-y-4 ${viewMode === "grid" ? "w-[100%]" : "w-[100%]"}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <h3 className="text-xl font-semibold text-gray-800">Plats</h3>
            <AnimatePresence mode="wait">
              {showCharts ? (
                <motion.div
                  key="charts"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-xl shadow-md p-0"
                >
                  <DishStats dishes={dishes} categories={categories} />
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <Transition
                    as={Fragment}
                    show={true}
                    enter="transition-opacity duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="transition-opacity duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                  >
                    <motion.div
                      className={
                        viewMode === "grid"
                          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                          : "space-y-4 w-full"
                      }
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      <AnimatePresence>
                        {displayedDishes.length > 0 && (
                          displayedDishes.map((dish, index) => (
                            <DishItem
                              viewMode={viewMode}
                              mappedDish={dish as unknown as MappedDish}
                              key={dish.id}
                              index={index}
                            />
                          ))
                        )}
                      </AnimatePresence>
                    </motion.div>
            
                  </Transition>
                  {displayedDishes.length === 0 && (
              <div>
                <NoResultsFound onAddNew={()=>setIsAddDishOpen(true)} />
              </div>
                        )}
                  {filteredAndSortedDishes.length > 0 && (
                    <div className="mt-6">
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                          <label htmlFor="itemsPerPage" className="text-sm text-gray-600">
                            Plats par page:
                          </label>
                          <select
                            id="itemsPerPage"
                            value={itemsPerPage}
                            onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                            className="border rounded-md p-1 text-sm"
                          >
                            {[8, 12, 24, 36].map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="text-sm text-gray-600">
                          Page {currentPage + 1} sur {totalPages || 1}
                        </div>
                      </div>

                      <ReactPaginate
                        previousLabel={<ChevronLeft className="w-5 h-5" />}
                        nextLabel={<ChevronRight className="w-5 h-5" />}
                        breakLabel="..."
                        pageCount={totalPages || 1}
                        marginPagesDisplayed={2}
                        pageRangeDisplayed={3}
                        onPageChange={handlePageChange}
                        containerClassName="flex justify-center items-center space-x-2"
                        pageClassName="flex items-center justify-center w-8 h-8 rounded-full border border-gray-300 hover:bg-gray-100"
                        pageLinkClassName="flex items-center justify-center w-full h-full text-gray-700"
                        previousClassName="flex items-center justify-center w-8 h-8 rounded-full border border-gray-300 hover:bg-gray-100"
                        previousLinkClassName="flex items-center justify-center w-full h-full"
                        nextClassName="flex items-center justify-center w-8 h-8 rounded-full border border-gray-300 hover:bg-gray-100"
                        nextLinkClassName="flex items-center justify-center w-full h-full"
                        breakClassName="flex items-center justify-center w-8 h-8"
                        breakLinkClassName="text-gray-500"
                        activeClassName="bg-red-600 border-red-600 text-white hover:bg-red-700"
                        activeLinkClassName="text-white"
                        disabledClassName="opacity-50 cursor-not-allowed"
                        forcePage={currentPage}
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      ) : (
        <p className="text-gray-600 w-full flex justify-center text-lg font-medium">
          Aucun plat trouvé, pensez à ajouter un nouveau plat
        </p>
      )}

      <AddDishModal isOpen={isAddDishOpen} onClose={() => setIsAddDishOpen(false)} />
    </motion.div>
  );
};

interface FilterPanelProps {
  categories: any[]; // Remplacer par le type correct des catégories
  selectedCategory: string | null;
  setSelectedCategory: (value: string | null) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  sortOption: string;
  setSortOption: (value: string) => void;
  selectedAvailability: "all" | "available" | "unavailable";
  handleAvailabilityChange: (newValue: SingleValue<AvailabilityOption>, actionMeta: ActionMeta<AvailabilityOption>) => void;
  viewMode: "grid" | "list";
  setViewMode: (value: "grid" | "list") => void;
  availabilityOptions: AvailabilityOption[];
}

const FilterPanel = ({
  categories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  sortOption,
  setSortOption,
  selectedAvailability,
  handleAvailabilityChange,
  viewMode,
  setViewMode,
  availabilityOptions,
}: FilterPanelProps) => {
  const [isFiltersPanelOpen, setIsFiltersPanelOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth >= 1024) {
        setIsFiltersPanelOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowWidth < 1024;
  const showFiltersAsPanel = isMobile && isFiltersPanelOpen;
  const showFiltersInline = !isMobile || !isFiltersPanelOpen;

  const activeFilterCount = [
    selectedCategory !== null,
    searchQuery.trim() !== "",
    sortOption !== "name-asc",
    selectedAvailability !== "all",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setSortOption("name-asc");
    handleAvailabilityChange({ value: "all", label: "Tous" }, { action: "select-option" });
  };

  const customSelectStyles = {
    control: (provided: any) => ({
      ...provided,
      borderRadius: "0.5rem",
      borderColor: "#E5E7EB",
      boxShadow: "none",
      "&:hover": { borderColor: "#D1D5DB" },
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: "0.5rem",
      overflow: "hidden",
      zIndex: 50,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
      color: state.isSelected ? "white" : "#1f2937",
      "&:hover": { backgroundColor: "#f3f4f6" },
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: "#1f2937",
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: "#9ca3af",
    }),
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <motion.button
          className={`flex items-center text-sm px-4 py-2 rounded-lg font-medium ${
            activeFilterCount > 0 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
          }`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsFiltersPanelOpen(!isFiltersPanelOpen)}
          aria-expanded={isFiltersPanelOpen}
          aria-controls="filter-panel"
        >
          <Filter size={18} className="mr-2" />
          Filtres
          {activeFilterCount > 0 && (
            <span className="ml-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              {activeFilterCount}
            </span>
          )}
        </motion.button>

        {/* <div className="flex items-center gap-2">
          <Switch.Group>
            <div className="flex items-center gap-2">
              <Switch
                checked={viewMode === "grid"}
                onChange={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
                className={`${
                  viewMode === "grid" ? "bg-blue-600" : "bg-gray-200"
                } relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 ease-in-out`}
              >
                <span
                  className={`${
                    viewMode === "grid" ? "translate-x-6" : "translate-x-178"
                  } inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 ease-in-out`}
                />
              </Switch>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md ${viewMode === "grid" ? "bg-gray-200" : "bg-white"}`}
                  title="Vue en grille"
                >
                  <Grid size={18} className="text-gray-600" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md ${viewMode === "list" ? "bg-gray-200" : "bg-white"}`}
                  title="Vue en liste"
                >
                  <List size={18} className="text-gray-600" />
                </button>
              </div>
            </div>
          </Switch.Group>
        </div> */}
      </div>

      {isMobile && (
        <motion.div
          className={`fixed inset-0 bg-black bg-opacity-50 z-40 ${showFiltersAsPanel ? "block" : "hidden"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: showFiltersAsPanel ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setIsFiltersPanelOpen(false)}
        >
          <motion.div
            className="absolute right-0 top-0 h-full w-4/5 max-w-md bg-white p-6 overflow-y-auto"
            initial={{ x: "100%" }}
            animate={{ x: showFiltersAsPanel ? 0 : "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold">Filtres</h2>
              <button
                onClick={() => setIsFiltersPanelOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>

            <FilterContent
              customSelectStyles={customSelectStyles}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              sortOption={sortOption}
              setSortOption={setSortOption}
              availabilityOptions={availabilityOptions}
              selectedAvailability={selectedAvailability}
              handleAvailabilityChange={handleAvailabilityChange}
              activeFilterCount={activeFilterCount}
              resetFilters={resetFilters}
              isMobile={true}
            />
          </motion.div>
        </motion.div>
      )}

      {showFiltersInline && (
        <motion.div
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <FilterContent
            customSelectStyles={customSelectStyles}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            sortOption={sortOption}
            setSortOption={setSortOption}
            availabilityOptions={availabilityOptions}
            selectedAvailability={selectedAvailability}
            handleAvailabilityChange={handleAvailabilityChange}
            activeFilterCount={activeFilterCount}
            resetFilters={resetFilters}
            isMobile={false}
          />
        </motion.div>
      )}
    </div>
  );
};

interface FilterContentProps {
  customSelectStyles: any;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  categories: any[];
  selectedCategory: string | null;
  setSelectedCategory: (value: string | null) => void;
  sortOption: string;
  setSortOption: (value: string) => void;
  availabilityOptions: AvailabilityOption[];
  selectedAvailability: "all" | "available" | "unavailable";
  handleAvailabilityChange: (newValue: SingleValue<AvailabilityOption>, actionMeta: ActionMeta<AvailabilityOption>) => void;
  activeFilterCount: number;
  resetFilters: () => void;
  isMobile: boolean;
}

const FilterContent = ({
  customSelectStyles,
  searchQuery,
  setSearchQuery,
  categories,
  selectedCategory,
  setSelectedCategory,
  sortOption,
  setSortOption,
  availabilityOptions,
  selectedAvailability,
  handleAvailabilityChange,
  activeFilterCount,
  resetFilters,
  isMobile,
}: FilterContentProps) => {
  return (
    <>
      <div
        className={
          isMobile
            ? "space-y-6"
            : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        }
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie
          </label>
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tri
          </label>
          <SortOptions sortOption={sortOption} setSortOption={setSortOption} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Disponibilité
          </label>
          <Select
            options={availabilityOptions}
            value={availabilityOptions.find(
              (option) => option.value === selectedAvailability
            )}
            onChange={handleAvailabilityChange}
            styles={customSelectStyles}
            placeholder="Disponibilité"
            isClearable={false}
            isSearchable={false}
            className="text-sm"
          />
        </div>
      </div>

      {activeFilterCount > 0 && (
        <motion.button
          className="mt-4 text-sm text-red-600 hover:text-red-800 font-medium flex items-center"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={resetFilters}
        >
          <X size={16} className="mr-1" />
          Réinitialiser les filtres
        </motion.button>
      )}
    </>
  );
};

interface CategoryFilterProps {
  categories: { id: string; name: string }[];
  selectedCategory: string | null;
  setSelectedCategory: (value: string | null) => void;
}

const CategoryFilter = ({ categories, selectedCategory, setSelectedCategory }: CategoryFilterProps) => {
  const options = [
    { value: null, label: "Toutes les catégories" },
    ...categories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  return (
    <Select
      options={options}
      value={options.find((option) => option.value === selectedCategory)}
      onChange={(option) => setSelectedCategory(option ? option.value : null)}
      isClearable={false}
      placeholder="Toutes les catégories"
      styles={{
        control: (provided) => ({
          ...provided,
          borderRadius: "0.5rem",
          borderColor: "#E5E7EB",
          boxShadow: "none",
          "&:hover": { borderColor: "#D1D5DB" },
        }),
        menu: (provided) => ({
          ...provided,
          borderRadius: "0.5rem",
          overflow: "hidden",
          zIndex: 50,
        }),
        option: (provided, state) => ({
          ...provided,
          backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
          color: state.isSelected ? "white" : "#1f2937",
          "&:hover": { backgroundColor: "#f3f4f6" },
        }),
        singleValue: (provided) => ({
          ...provided,
          color: "#1f2937",
        }),
        placeholder: (provided) => ({
          ...provided,
          color: "#9ca3af",
        }),
      }}
      className="text-sm"
    />
  );
};

interface SortOptionsProps {
  sortOption: string;
  setSortOption: (value: string) => void;
}

const SortOptions = ({ sortOption, setSortOption }: SortOptionsProps) => {
  const options = [
    { value: "name-asc", label: "Nom (A-Z)" },
    { value: "name-desc", label: "Nom (Z-A)" },
    { value: "price-asc", label: "Prix (croissant)" },
    { value: "price-desc", label: "Prix (décroissant)" },
    { value: "popularity-asc", label: "Popularité (croissant)" },
    { value: "popularity-desc", label: "Popularité (décroissant)" },
  ];

  return (
    <Select
      options={options}
      value={options.find((option) => option.value === sortOption)}
      onChange={(option) => setSortOption(option?.value || "name-asc")}
      isClearable={false}
      placeholder="Trier par"
      styles={{
        control: (provided) => ({
          ...provided,
          borderRadius: "0.5rem",
          borderColor: "#E5E7EB",
          boxShadow: "none",
          "&:hover": { borderColor: "#D1D5DB" },
        }),
        menu: (provided) => ({
          ...provided,
          borderRadius: "0.5rem",
          overflow: "hidden",
          zIndex: 50,
        }),
        option: (provided, state) => ({
          ...provided,
          backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
          color: state.isSelected ? "white" : "#1f2937",
          "&:hover": { backgroundColor: "#f3f4f6" },
        }),
        singleValue: (provided) => ({
          ...provided,
          color: "#1f2937",
        }),
        placeholder: (provided) => ({
          ...provided,
          color: "#9ca3af",
        }),
      }}
      className="text-sm"
    />
  );
};

export default DishManagement;