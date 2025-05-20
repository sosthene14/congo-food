interface TabsNavigationProps {
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
}

const TabsNavigation = ({ selectedTab, setSelectedTab }: TabsNavigationProps) => {
  const tabs = [
    { id: "menu", label: "Menu" },
    { id: "about", label: "À propos" },
    { id: "shared", label: "Options partagées" },
    { id: "reviews", label: "Commentaires" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 mb-8">
      <div className="flex space-x-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex-1 py-3 px-4 text-sm font-medium rounded-full transition ${
              selectedTab === tab.id
                ? "bg-orange-500 text-white"
                : "bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
            onClick={() => setSelectedTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TabsNavigation;