import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, AuthToken } from '@/types';
import { 
  login as authLogin, 
  logout as authLogout, 
  signup as authSignup,
  getCurrentUser,
  getAuthCookie,
  requestPasswordReset,
  resetPassword as authResetPassword,
  updateUserProfile as authUpdateProfile
} from '@/services/authService';
import { seedInitialData, isDataSeeded } from '@/lib/seedData';

interface AuthContextType {
  user: User | null;
  token: AuthToken | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    department?: string;
    phone?: string;
  }) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<AuthToken | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Seed initial data if needed
        if (!await isDataSeeded()) {
          await seedInitialData();
        }
        
        // Check for existing session
        const storedToken = getAuthCookie();
        if (storedToken) {
          const currentUser = await getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
            setToken(storedToken);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authLogin({ email, password });
    setUser(result.user);
    setToken(result.token);
  };

  const logout = async () => {
    await authLogout(user?.id);
    setUser(null);
    setToken(null);
  };

  const signup = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    department?: string;
    phone?: string;
  }) => {
    const result = await authSignup(data);
    setUser(result.user);
    setToken(result.token);
  };

  const forgotPassword = async (email: string) => {
    await requestPasswordReset(email);
  };

  const resetPasswordFn = async (resetToken: string, newPassword: string) => {
    await authResetPassword(resetToken, newPassword);
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) throw new Error('Not authenticated');
    const updatedUser = await authUpdateProfile(user.id, updates);
    setUser(updatedUser);
  };

  const hasRole = (roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        signup,
        forgotPassword,
        resetPassword: resetPasswordFn,
        updateProfile,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
