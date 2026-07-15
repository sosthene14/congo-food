import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Mail, Lock, User, ChevronRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '../components/layout/Header';
import useRegister from '../hooks/useRegister';
import useLogin from '../hooks/useLogin';
import { foodRegister } from '../assets/images/image';

// Validation schema
const registerSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  role: z.enum(['customer', 'restaurant'], { errorMap: () => ({ message: 'Veuillez sélectionner un rôle' }) }),
});

type RegisterFormData = z.infer<typeof registerSchema>;

// Animation variants for fade-in
const fadeInVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { register: registerUser, isLoading } = useRegister();
  const { googleLogin, isGoogleLoading } = useLogin();
  const [userRole, setUserRole] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: undefined,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    await registerUser(data);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${foodRegister})`,
      }}
    >
      <Header />
      <main className="flex-grow flex items-center justify-center p-4">
        <motion.div
          className="w-full max-w-xl bg-black/50 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-white/20"
          variants={fadeInVariants}
          initial="hidden"
          animate="visible"
        >
          <h1 className="text-2xl font-bold text-white mb-4 text-center">Inscription</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-white mb-1">
                Nom
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-300" />
                </div>
                <input
                  type="text"
                  id="name"
                  {...register('name')}
                  className={`block w-full pl-10 pr-3 py-3 border ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all`}
                  placeholder="Entrez votre nom"
                  disabled={isLoading}
                />
              </div>
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white mb-1">
                Adresse email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-gray-300" />
                </div>
                <input
                  type="email"
                  id="email"
                  {...register('email')}
                  className={`block w-full pl-10 pr-3 py-3 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all`}
                  placeholder="votreemail@exemple.com"
                  disabled={isLoading}
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={18} className="text-gray-300" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  {...register('password')}
                  className={`block w-full pl-10 pr-10 py-3 border ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all`}
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff size={18} className="text-gray-300 hover:text-gray-400" />
                  ) : (
                    <Eye size={18} className="text-gray-300 hover:text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Rôle</label>
              <div className="flex space-x-4">
                <label className="flex items-center text-white">
                  <input
                    type="radio"
                    value="customer"
                    {...register('role',{onChange:()=>setUserRole('customer')})}
                    className="mr-2 text-orange-500 focus:ring-orange-500"
                    disabled={isLoading}
                  />
                  Client
                </label>
                <label className="flex items-center text-white">
                  <input
                    type="radio"
                    value="restaurant"
                    {...register('role',{onChange:()=>setUserRole('restaurant')})}
                    className="mr-2 text-orange-500 focus:ring-orange-500"
                    disabled={isLoading}
                  />
                  Restaurant
                </label>
              </div>
              {errors.role && <p className="mt-1 text-sm text-red-500">{errors.role.message}</p>}
            </div>
            <button
              type="submit"
              className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all flex items-center justify-center group disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin mr-2" />
              ) : (
                <>
                  <span className="font-medium">S'inscrire</span>
                  <ChevronRight size={18} className="ml-1 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
          <div className="mt-6 flex items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <div className="mx-3 text-sm text-white">ou</div>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>
          <div className="mt-6">
            <button
              onClick={() => googleLogin()}
              className="w-full bg-white/20 text-white py-3 px-4 rounded-lg border border-gray-300 hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              disabled={isGoogleLoading}
            >
              {isGoogleLoading ? (
                <Loader2 size={18} className="animate-spin mr-2" />
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Continuer avec Google</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-8 text-center text-white">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-orange-300 hover:text-orange-400 font-medium">
              Connectez-vous
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
};

export default Register;