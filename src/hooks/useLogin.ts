import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

interface LoginData {
  email: string;
  password: string;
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

const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const login = async (data: LoginData) => {
    setIsLoading(true);
    try {
      const response = await api.post<AuthResponse>('/auth/login', data);
      const { accessToken, refreshToken, user } = response.data;
      setAuth(user, accessToken, refreshToken);
      toast.success('Connexion réussie !');
      window.location.reload()
      navigate('/dashboard');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.erreur || 'Erreur lors de la connexion. Veuillez réessayer.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsGoogleLoading(true);
      try {
        console.log('Google auth response:', tokenResponse);
        
        // Envoi du code d'autorisation au backend
        const response = await api.post<AuthResponse>('/auth/google', {
          code: tokenResponse.code,
        });
        
        const { accessToken, refreshToken, user } = response.data;
        setAuth(user, accessToken, refreshToken);
        toast.success('Connexion avec Google réussie !');
        window.location.reload()
        navigate('/dashboard');
      } catch (error: any) {
        console.error('Google login error:', error);
        const errorMessage =
          error.response?.data?.error || 'Erreur lors de la connexion avec Google, Veuillez réessayer';
        toast.error(errorMessage);
      } finally {
        setIsGoogleLoading(false);
      }
    },
    onError: (error) => {
      console.error('Google login error:', error);
      toast.error('Erreur lors de la connexion avec Google, Veuillez réessayer');
      setIsGoogleLoading(false);
    },
    flow: 'auth-code',
    scope: 'openid email profile',
    ux_mode: 'popup',
  });

  return { login, googleLogin, isLoading, isGoogleLoading };
};

export default useLogin;