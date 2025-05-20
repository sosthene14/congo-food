import React from 'react';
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
import { ToastContainer } from 'react-toastify';
import RestaurantOrderingSystem from './components/home/restauDetails/RestaurantsDetails';
  

     const App: React.FC = () => {
        const {user,accessToken} = useAuthStore();
       
         return (
            <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
   <Router>
   <ToastContainer />
                    <SplashScreen>
                <Routes>
                     <Route path="/" element={accessToken && user?.role === ROLES.RESTAURANT ? <RestauDashBoard /> : <Home />} />
                     <Route path="/restaurants" element={<RestaurantList />} />
                        <Route path="/restaurants/:id" element={<RestaurantList />} />
                        <Route path="/restaurants/details/:restautName" element={<RestaurantOrderingSystem />} />
                        <Route path="/dashboard" element={accessToken && user?.role === ROLES.RESTAURANT ? <RestauDashBoard /> : accessToken && user?.role === ROLES.CLIENT && <Home />} />
  
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                 </Routes>
                </SplashScreen>
               
           
             </Router>
            </GoogleOAuthProvider>
          
         );
     };

     export default App;