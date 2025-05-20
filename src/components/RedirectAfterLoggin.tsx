import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { ROLES } from '../types/role';

const RedirectAfterLogin = () => {
  const { user, accessToken } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (accessToken && user?.role === ROLES.RESTAURANT) {
      if (user.restaurantName?.length > 0) {
        navigate('/dashboard');
      } else {
        navigate('/welcome');
      }
    }
  }, [user, accessToken, navigate]);

  return null; // ou un loader
};

export default RedirectAfterLogin;
