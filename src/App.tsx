import React  from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import RestaurantList from './pages/RestaurantList';
import 'react-multi-carousel/lib/styles.css';
import Login from './pages/Login';
import Register from './pages/Register';
import useAuthStore from './store/authStore';
import { ROLES } from './types/role';
import { RestauDashBoard } from './components/restaurantDashBoard/RestauDashBoard';
import SplashScreen from './components/SplashScreen';
import { GoogleOAuthProvider } from '@react-oauth/google';
import RestaurantOrderingSystem from './components/home/restauDetails/RestaurantsDetails';
import NotFoundPage from './pages/NotFoundPage';
import { ConfigProvider } from 'antd';
import { OrderDetails } from './components/orders/TrackOrder';
    import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import AllRestaurant from './components/restaurantDashBoard/AllRestaurant';
import  { Toaster } from 'react-hot-toast';


const App: React.FC = () => {
  const { user, accessToken } = useAuthStore();


   
  return (
     <ConfigProvider
    theme={{
      token: {
        // Seed Token
        colorPrimary: '#f97316',
        borderRadius: 10,

        // Alias Token
        colorBgContainer: 'white',
      },
    }}
  >
 <DndProvider backend={HTML5Backend}>
 <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENTid}>
      <Router>
        <Toaster position="top-right"  />
        <SplashScreen>
          <Routes>
            {/* Home route with conditional rendering based on role */}
            <Route 
              path="/" 
              element={accessToken && user?.role === ROLES.RESTAURANT ? <RestauDashBoard /> : <Home />} 
            />
            
            {/* Restaurant routes */}
            <Route path="/restaurants" element={<AllRestaurant />} />
            <Route path="/restaurants/:id" element={<RestaurantList />} />
            <Route path="/restaurants/details/:restautName" element={<RestaurantOrderingSystem />} />
            
            
            
            {/* Dashboard route with conditional rendering based on role */}
            <Route 
              path="/dashboard" 
              element={
                accessToken && user?.role === ROLES.RESTAURANT 
                  ? <RestauDashBoard /> 
                  : (accessToken && user?.role === ROLES.CUSTOMER ? <Home /> : <NotFoundPage />)
              } 
            />
  
            {/* Authentication routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/order/track/:id" element={<OrderDetails />} />
            
            {/* 404 - Not Found route - must be last */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </SplashScreen>
      </Router>
    </GoogleOAuthProvider>
</DndProvider>
  </ConfigProvider>
   
  );
};

export default App;