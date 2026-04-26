import React, { createContext, useEffect, useMemo, useState } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  createGoogleCredential,
  configureGoogleAuth,
  extractGoogleIdToken,
  getFirebaseAuth,
} from '../firebase/firebase';
import todoService from '../../services/todoService';

type ThemeMode = 'light' | 'dark';

export type AppUser = {
  uid: string;
  name: string;
  email: string;
  avatar: string;
};

type AppTheme = {
  background: string;
  surface: string;
  panel: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  overlay: string;
};

type AppContextType = {
  user: AppUser | null;
  isAuthenticated: boolean;
  isAuthInitializing: boolean;
  isAuthLoading: boolean;
  authError: string;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  theme: AppTheme;
};

const lightTheme: AppTheme = {
  background: '#F5F3EC',
  surface: '#FFF9EC',
  panel: '#FFFFFF',
  primary: '#1D4B45',
  secondary: '#5E8E86',
  accent: '#E0A640',
  text: '#1A2E2C',
  textMuted: '#5A6E6B',
  border: '#D9D6C9',
  danger: '#B64040',
  overlay: 'rgba(20, 26, 27, 0.45)',
};

const darkTheme: AppTheme = {
  background: '#121D1B',
  surface: '#1B2B28',
  panel: '#20332F',
  primary: '#86BDAE',
  secondary: '#A8C8C1',
  accent: '#E5B65A',
  text: '#E7F2EF',
  textMuted: '#B9CDC8',
  border: '#304744',
  danger: '#E27676',
  overlay: 'rgba(0, 0, 0, 0.55)',
};

const DEFAULT_CONTEXT: AppContextType = {
  user: null,
  isAuthenticated: false,
  isAuthInitializing: true,
  isAuthLoading: false,
  authError: '',
  loginWithGoogle: async () => {},
  logout: async () => {},
  clearAuthError: () => {},
  themeMode: 'light',
  isDark: false,
  toggleTheme: () => {},
  theme: lightTheme,
};

export const AppContext = createContext<AppContextType>(DEFAULT_CONTEXT);

const mapUser = (firebaseUser: FirebaseAuthTypes.User | null): AppUser | null => {
  if (!firebaseUser) {
    return null;
  }

  return {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    email: firebaseUser.email || '',
    avatar: firebaseUser.photoURL || '',
  };
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [isAuthInitializing, setIsAuthInitializing] = useState(true);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    configureGoogleAuth();
    const unsubscribe = getFirebaseAuth().onIdTokenChanged((firebaseUser) => {
      setUser(mapUser(firebaseUser));
      setIsAuthInitializing(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    try {
      setIsAuthLoading(true);
      setAuthError('');

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();
      const idToken = extractGoogleIdToken(signInResult);

      if (!idToken) {
        throw new Error('No ID token found from Google sign-in');
      }

      const credential = createGoogleCredential(idToken);
      await getFirebaseAuth().signInWithCredential(credential);

      const currentUser = getFirebaseAuth().currentUser;
      if (!currentUser) {
        throw new Error('Firebase auth state is empty after sign-in');
      }

      await todoService.trackUserLogin(
        currentUser.displayName || undefined,
        currentUser.email || undefined,
        currentUser.photoURL || undefined
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google login failed';
      setAuthError(message);
      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsAuthLoading(true);
      setAuthError('');
      await getFirebaseAuth().signOut();
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      setAuthError(message);
      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const value = useMemo<AppContextType>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAuthInitializing,
      isAuthLoading,
      authError,
      loginWithGoogle,
      logout,
      clearAuthError: () => setAuthError(''),
      themeMode,
      isDark: themeMode === 'dark',
      toggleTheme,
      theme: themeMode === 'dark' ? darkTheme : lightTheme,
    }),
    [user, isAuthInitializing, isAuthLoading, authError, themeMode]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
