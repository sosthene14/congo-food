import { Sidebar } from "./Sidebar";
import useLocalStorage from "use-local-storage";

export const RestauDashBoard = () => {

const [activeSection, setActiveSection] = useLocalStorage<string>("activeComponent","dashboard");




return (
  <div className="flex h-screen bg-gradient-to-br from-gray-100 to-gray-200">
    <Sidebar 
      activeSection={activeSection}
      setActiveSection={setActiveSection}
    />
   
  </div>
);
};