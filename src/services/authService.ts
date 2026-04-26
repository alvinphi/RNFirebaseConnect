import {
  configureGoogleAuth,
  loginWithGoogle as firebaseLoginWithGoogle,
  logoutGoogle as firebaseLogoutGoogle,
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
    const result = await firebaseLoginWithGoogle();
    const user = result.user;

    return {
      uid: user.uid,
      name: user.displayName || 'User',
      email: user.email || '',
      avatar: user.photoURL || '',
    };
  }

  async logoutGoogle(): Promise<void> {
    await firebaseLogoutGoogle();
  }
}

export const authService = new AuthService();