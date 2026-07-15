import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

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
    role: 'customer' | 'restaurant';
  };
}

const useLogin = (userRole=null) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
const login = async (data: LoginData) => {
  setIsLoading(true);
  try {
    const response = await api.post<AuthResponse>('/auth/login', data);
    console.log(response)
    const { accessToken, refreshToken, user } = response.data;
    setAuth(user, accessToken, refreshToken);
    toast.success('Connexion réussie !');
    navigate('/dashboard');
  } catch (error: any) {
    console.error('Login error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      config: error.config,
    }); // Detailed debug log
    let errorMessage = 'Erreur lors de la connexion. Veuillez réessayer.';

    if (error.response) {
      if (error.response.data?.erreur) {
        // Single error message from backend
        errorMessage = error.response.data.erreur;
      } else if (error.response.data?.erreurs) {
        // Validation errors from middleware
        errorMessage = error.response.data.erreurs.map((err: any) => err.msg).join(', ');
      } else {
        // Handle cases where response body is empty
        errorMessage = `Erreur ${error.response.status}: Problème d'authentification. Veuillez vérifier vos identifiants.`;
      }
    } else if (error.request) {
      // No response received (e.g., network error, CORS)
      errorMessage = 'Erreur réseau ou problème de connexion au serveur. Veuillez réessayer.';
    } else {
      // Other errors (e.g., Axios setup issue)
      errorMessage = `Erreur: ${error.message}`;
    }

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
          role:userRole
        });
        
        const { accessToken, refreshToken, user } = response.data;
     
        toast.success('Connexion avec Google réussie !');
        navigate("/")
        setTimeout(() => {
             setAuth(user, accessToken, refreshToken);
        }, 1500);
       
        // navigate('/dashboard');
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