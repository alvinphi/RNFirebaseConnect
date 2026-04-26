import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  createGoogleCredential,
  configureGoogleAuth,
  extractGoogleIdToken,
  getFirebaseAuth,
} from '../firebase/firebase';

type UserInfo = {
  uid: string;
  name: string;
  email: string;
  avatar: string;
};

export class AuthService {
  async loginGoogle(): Promise<UserInfo> {
    configureGoogleAuth();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const signInResult = await GoogleSignin.signIn();
    const idToken = extractGoogleIdToken(signInResult);
    if (!idToken) {
      throw new Error('No ID token found from Google sign-in');
    }

    const credential = createGoogleCredential(idToken);
    const result = await getFirebaseAuth().signInWithCredential(credential);
    const user = result.user;

    return {
      uid: user.uid,
      name: user.displayName || 'User',
      email: user.email || '',
      avatar: user.photoURL || '',
    };
  }

  async logoutGoogle(): Promise<void> {
    await getFirebaseAuth().signOut();
    await GoogleSignin.revokeAccess();
    await GoogleSignin.signOut();
  }
}

export const authService = new AuthService();