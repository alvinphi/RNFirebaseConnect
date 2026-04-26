import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FIREBASE_WEB_CLIENT_ID } from './config';

export type FirebaseUser = {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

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

export const getServerTimestamp = () => firestore.FieldValue.serverTimestamp();
export const getIncrement = (value: number) => firestore.FieldValue.increment(value);
export const createWriteBatch = () => firestore().batch();

export const createGoogleCredential = (idToken: string) =>
  auth.GoogleAuthProvider.credential(idToken);

export const extractGoogleIdToken = (result: unknown) => {
  const withData = result as { data?: { idToken?: string } };
  const legacy = result as { idToken?: string };
  return withData.data?.idToken ?? legacy.idToken;
};

export const loginWithGoogle = async () => {
  configureGoogleAuth();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  const signInResult = await GoogleSignin.signIn();
  const idToken = extractGoogleIdToken(signInResult);
  if (!idToken) {
    throw new Error('No ID token found from Google sign-in');
  }

  const credential = createGoogleCredential(idToken);
  return getFirebaseAuth().signInWithCredential(credential);
};

export const logoutGoogle = async () => {
  await getFirebaseAuth().signOut();
  await GoogleSignin.revokeAccess();
  await GoogleSignin.signOut();
};
