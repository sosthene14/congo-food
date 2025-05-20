import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'client' | 'restaurant';
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'client' | 'restaurant';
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
      setAuth(user, accessToken, refreshToken);
      toast.success('Inscription réussie !');
      navigate('/dashboard');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de l'inscription. Veuillez réessayer.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return { register, isLoading };
};

export default useRegister;