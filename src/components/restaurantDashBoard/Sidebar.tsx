import { motion, AnimatePresence } from "framer-motion";
import { 
  Truck, 
  LogOut, 
  ChevronRight, 
  ChevronLeft,
  LayoutDashboard,
  Utensils,
  UserCircle,
  Settings
} from "lucide-react";
import { useState, useEffect } from "react";
import useAuthStore from "../../store/authStore";
import { logo } from "../../assets/images/image";
import { Navbar } from "./Navbar";
import { DashboardContent } from "./DashboardContent";

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

export const Sidebar = ({ activeSection, setActiveSection }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const { logout } = useAuthStore();
const [sidebarOpen, setSidebarOpen] = useState(false);
const {user} = useAuthStore()

  // Menu items for Congo Resto admin panel
  const menuItems = [
    { name: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
    // { name: "menu", label: "Gestion des menus", icon: Menu },
    {
      name: "orders",
      label: "Gestion des commandes",
      icon: Truck,
      subItems: [
        { name: "management", label: "Gestion", value: "orders/management" },
        { name: "general", label: "Vue Générale", value: "orders/general" },
      ],
    },
        { name: "plats", label: "Gestion des plats", icon: Utensils },

    {
      name: "restaurants",
      label: "Gestion du restaurant",
      icon: Settings,
      subItems: [
        { name: "general", label: "Générales", value: "restaurants/general" },
        { name: "hours", label: "Horaires", value: "restaurants/hours" },
      ],
    },
 
    { name: "profil", label: "Profil", icon: UserCircle },
  ];

  // Set expandedItem based on active section
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.subItems && activeSection.startsWith(`${item.name}/`)) {
        setExpandedItem(item.name);
      }
    });
  }, [activeSection]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      const errorMessage = error.message || "Une erreur est survenue lors de la déconnexion.";
      console.error("Erreur lors de la déconnexion :", errorMessage);
    }
  };

  // Toggle sidebar open/close
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setExpandedItem(null); // Collapse sub-menus when opening
    }
  };

  // Handle menu item click
  const handleItemClick = (item: any) => {
    if (item.subItems) {
      if (expandedItem === item.name) {
        setExpandedItem(null);
      } else {
        setExpandedItem(item.name);
        setActiveSection(item.subItems[0].value);
      }
    } else {
      setExpandedItem(null);
      setActiveSection(item.name);
    }
  };

  // Check if a sub-item is active
  const isSubItemActive = (subItemValue: string) => {
    return activeSection === subItemValue;
  };

  return (
    <>
      {/* Overlay when sidebar is open on mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 bg-black/30 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Desktop toggle button when sidebar is closed */}
      {!isOpen && (
        <motion.button
          className="fixed top-4 left-4 z-30 rounded-full p-2 bg-orange-500 text-white shadow-lg hidden lg:flex"
          onClick={toggleSidebar}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.2 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <ChevronRight size={18} />
        </motion.button>
      )}

      {/* Mobile toggle button */}
      <motion.button
        className={`fixed top-4 z-30 rounded-full p-2 bg-orange-500 text-white shadow-lg lg:hidden ${
          isOpen ? "left-64" : "left-4"
        }`}
        onClick={toggleSidebar}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.2 }}
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </motion.button>

      {/* Main sidebar */}
      <motion.aside
        className="fixed top-0 left-0 bottom-0 z-20 bg-gray-50 shadow-md flex flex-col h-screen font-sans"
        initial={{ x: -100, opacity: 0 }}
        animate={{ 
          x: isOpen ? 0 : -240,
          opacity: 1, 
          width: isOpen ? 240 : 70,
        }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-gray-200">
          <AnimatePresence>
            {isOpen && (
              <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
               
  {user?.restaurantLogo && user.restaurantLogo.trim() !== '' ? (

   <img 
  src={user.restaurantLogo} 
  alt="Logo du restaurant" 
  className="max-w-16 max-h-16 rounded-full object-contain"
/>

  
  ) : (
    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-orange-600 overflow-hidden">
            <img src={logo} alt="Logo par défaut" className="w-full h-full object-contain rounded-full" />

      </div>
  )}

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <h1 className="text-lg font-bold text-orange-500">
                    {user?.restaurantName}
                  </h1>
                  <p className="text-xs text-gray-600">Administration</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {isOpen && (
            <motion.button
              className="p-2 text-gray-600 hover:text-orange-500 bg-gray-100 rounded-full hidden lg:block"
              onClick={toggleSidebar}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft size={18} />
            </motion.button>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex-grow overflow-y-auto">
          <div className="px-2">
            {menuItems?.map((item) => (
              <div key={item.name} className="mb-1">
                <motion.button
                  className={`w-full cursor-pointer flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    activeSection === item.name ||
                    activeSection.startsWith(`${item.name}/`)
                      ? "bg-orange-100 text-orange-500 shadow-sm"
                      : "text-gray-700 hover:bg-orange-50 hover:text-orange-500 hover:shadow-sm"
                  }`}
                  onClick={() => handleItemClick(item)}
                  
                  whileTap={{ scale: 0.98 }}
                  title={isOpen ? undefined : item.label}
                >
                  <item.icon
                    size={isOpen ? 18 : 20}
                    className={`${
                      activeSection === item.name ||
                      activeSection.startsWith(`${item.name}/`)
                        ? "text-orange-500"
                        : "text-gray-600"
                    } ${isOpen ? "mr-3" : "mx-auto"}`}
                  />

                  <AnimatePresence>
                    {isOpen && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-grow text-left"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {isOpen && item.subItems && (
                    <motion.div
                      animate={{ rotate: expandedItem === item.name ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight size={16} className="text-gray-400" />
                    </motion.div>
                  )}
                </motion.button>

                {isOpen && item.subItems && expandedItem === item.name && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="ml-5 mt-1 space-y-1 border-l-2 border-orange-100 pl-3">
                      {item.subItems.map((subItem) => (
                        <motion.button
                          key={subItem.name}
                          className={`w-full flex items-center rounded-md px-3 py-2 text-sm ${
                            isSubItemActive(subItem.value)
                              ? "bg-orange-100 text-orange-500 font-medium shadow-sm"
                              : "text-gray-600 hover:bg-orange-50 hover:text-orange-500"
                          }`}
                          onClick={() => setActiveSection(subItem.value)}
                          whileHover={{ x: 3 }}
                          transition={{ duration: 0.2 }}
                        >
                          <span className="text-sm">{subItem.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200">
          <motion.button
            className={`w-full flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-500 transition-all duration-200 hover:shadow-sm`}
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            title={isOpen ? undefined : "Déconnexion"}
          >
            <LogOut
              size={isOpen ? 18 : 20}
              className={`text-gray-600 hover:text-orange-500 ${
                isOpen ? "mr-3" : "mx-auto"
              }`}
            />

            <AnimatePresence>
              {isOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Déconnexion
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.aside>

      {/* Main content container with padding-left depending on sidebar state */}
      <motion.div
        className="min-h-screen bg-gray-100 w-full"
        animate={{ 
          paddingLeft: isOpen ? 240 : 0
        }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
         <div className="flex-1 flex flex-col overflow-hidden">
      <Navbar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeSection={activeSection}
      />
      <DashboardContent setActiveSection={setActiveSection} activeSection={activeSection} />
    </div>
      </motion.div>
    </>
  );
};