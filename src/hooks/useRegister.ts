import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore, { User } from '../store/authStore';
import toast from 'react-hot-toast';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'restaurant';
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'customer' | 'restaurant';
  };
}

const useRegister = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);
      const { accessToken, refreshToken, user } = response.data;
      setAuth(user as User, accessToken, refreshToken);
      toast.success('Inscription réussie !');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Register error:', error);
      const errorMessage =error.response?.data?.erreur ;
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return { register, isLoading };
};

export default useRegister;