import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { FIREBASE_WEB_CONFIG } from './config';

export type FirebaseUser = {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

const requiredConfigKeys: Array<keyof typeof FIREBASE_WEB_CONFIG> = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

const ensureFirebaseWebConfig = () => {
  const missingKeys = requiredConfigKeys.filter((key) => !FIREBASE_WEB_CONFIG[key]);
  if (missingKeys.length > 0) {
    throw new Error(
      `Missing Firebase web config: ${missingKeys.join(', ')}. Set EXPO_PUBLIC_FIREBASE_* env vars.`
    );
  }
};

const ensureFirebaseApp = () => {
  if (!firebase.apps.length) {
    ensureFirebaseWebConfig();
    firebase.initializeApp(FIREBASE_WEB_CONFIG);
  }
  return firebase.app();
};

export const configureGoogleAuth = () => {
  ensureFirebaseApp();
};

export const getFirebaseAuth = () => {
  ensureFirebaseApp();
  return firebase.auth();
};

export const getFirebaseStore = () => {
  ensureFirebaseApp();
  return firebase.firestore();
};

export const getServerTimestamp = () => firebase.firestore.FieldValue.serverTimestamp();
export const getIncrement = (value: number) => firebase.firestore.FieldValue.increment(value);
export const createWriteBatch = () => getFirebaseStore().batch();

export const createGoogleCredential = (idToken: string) =>
  firebase.auth.GoogleAuthProvider.credential(idToken);

export const extractGoogleIdToken = (_result: unknown) => undefined;

export const loginWithGoogle = async () => {
  configureGoogleAuth();
  const provider = new firebase.auth.GoogleAuthProvider();
  return getFirebaseAuth().signInWithPopup(provider);
};

export const logoutGoogle = async () => {
  await getFirebaseAuth().signOut();
};
