import { Platform } from 'react-native';

const firebaseImpl =
  Platform.OS === 'web'
    ? require('./firebase.web')
    : require('./firebase.native');

export type FirebaseUser = {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

export const configureGoogleAuth = firebaseImpl.configureGoogleAuth as () => void;
export const getFirebaseAuth = firebaseImpl.getFirebaseAuth as () => any;
export const getFirebaseStore = firebaseImpl.getFirebaseStore as () => any;
export const getServerTimestamp = firebaseImpl.getServerTimestamp as () => any;
export const getIncrement = firebaseImpl.getIncrement as (value: number) => any;
export const createWriteBatch = firebaseImpl.createWriteBatch as () => any;
export const createGoogleCredential = firebaseImpl.createGoogleCredential as (idToken: string) => any;
export const extractGoogleIdToken = firebaseImpl.extractGoogleIdToken as (result: unknown) => string | undefined;
export const loginWithGoogle = firebaseImpl.loginWithGoogle as () => Promise<{ user: FirebaseUser }>;
export const logoutGoogle = firebaseImpl.logoutGoogle as () => Promise<void>;
