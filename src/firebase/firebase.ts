import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FIREBASE_WEB_CLIENT_ID } from './config';

let googleConfigured = false;

export const configureGoogleAuth = () => {
  if (googleConfigured) {
    return;
  }

  GoogleSignin.configure({
    webClientId: FIREBASE_WEB_CLIENT_ID,
  });

  googleConfigured = true;
};

export const getFirebaseAuth = () => auth();
export const getFirebaseStore = () => firestore();

export const createGoogleCredential = (idToken: string) =>
  auth.GoogleAuthProvider.credential(idToken);

export const extractGoogleIdToken = (result: unknown) => {
  const withData = result as { data?: { idToken?: string } };
  const legacy = result as { idToken?: string };
  return withData.data?.idToken ?? legacy.idToken;
};
