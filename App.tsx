import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Image, StyleSheet, Text, View } from 'react-native';

import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { TodoListScreen } from './screens/TodoListScreen';
import todoService from './services/todoService';

function extractIdToken(result: unknown) {
  const withData = result as { data?: { idToken?: string } };
  const legacy = result as { idToken?: string };
  return withData.data?.idToken ?? legacy.idToken;
}

async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const signInResult = await GoogleSignin.signIn();
  const idToken = extractIdToken(signInResult);

  if (!idToken) {
    throw new Error('No ID token found');
  }

  const googleCredential = auth.GoogleAuthProvider.credential(idToken);
  return auth().signInWithCredential(googleCredential);
}

GoogleSignin.configure({
  webClientId: '733561118491-ibfemuo1silq3bvngnmoc6il0dg8uir1.apps.googleusercontent.com',
});

export default function App() {
  const [user, setUser] = useState<ReturnType<typeof auth>['currentUser']>(null);
  const [loading, setLoading] = useState(false);
  const [authInitializing, setAuthInitializing] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [userInitialized, setUserInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = auth().onIdTokenChanged((firebaseUser) => {
      setUser(firebaseUser);
    });

    const restoreSession = async () => {
      try {
        if (auth().currentUser) {
          setUser(auth().currentUser);
          return;
        }

        const hasGoogleSession = await GoogleSignin.hasPreviousSignIn();
        if (!hasGoogleSession) {
          return;
        }

        const silentSignInResult = await GoogleSignin.signInSilently();
        const idToken = extractIdToken(silentSignInResult);

        if (!idToken) {
          return;
        }

        const credential = auth.GoogleAuthProvider.credential(idToken);
        await auth().signInWithCredential(credential);
      } catch {
        // Keep app usable even if silent restore fails.
      } finally {
        setAuthInitializing(false);
      }
    };

    restoreSession();

    return unsubscribe;
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      
      // 1️⃣ Sign in with Google
      await signInWithGoogle();
      
      // 2️⃣ Wait for Firebase to update auth state
      // Use a small timeout to ensure auth().currentUser is populated
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 3️⃣ Get current user after sign-in
      const currentUser = auth().currentUser;
      console.log('🔐 Current user after sign-in:', currentUser?.uid, currentUser?.email);
      
      if (currentUser && currentUser.uid) {
        // 4️⃣ Track login (create new user or update lastLogin)
        console.log('📝 Tracking login for user:', currentUser.uid);
        await todoService.trackUserLogin(
          currentUser.displayName || undefined,
          currentUser.email || undefined,
          currentUser.photoURL || undefined
        );
        setUserInitialized(true);
      } else {
        throw new Error('User authentication failed - no current user');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google login failed';
      console.error('❌ Login error:', message);
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      setUserInitialized(false);  // Reset after logout
      await auth().signOut();
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  if (authInitializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1f6f4a" />
        <Text style={styles.loadingText}>Checking login state...</Text>
      </View>
    );
  }

  if (user && userInitialized) {
    return <TodoListScreen user={user} onLogout={handleLogout} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Google Login</Text>

      {!user ? (
        <View style={styles.card}>
          <Text style={styles.subtitle}>Sign in to continue</Text>
          <Button title={loading ? 'Signing in...' : 'Login with Google'} onPress={handleGoogleLogin} disabled={loading} />
        </View>
      ) : (
        <View style={styles.card}>
          {user.photoURL ? <Image source={{ uri: user.photoURL }} style={styles.avatar} /> : null}
          <Text style={styles.userName}>{user.displayName || 'No display name'}</Text>
          <Text style={styles.userInfo}>{user.email || 'No email'}</Text>
          <Text style={styles.userInfo}>UID: {user.uid}</Text>
          <View style={styles.logoutButtonWrapper}>
            <Button title={loading ? 'Signing out...' : 'Logout'} onPress={handleLogout} disabled={loading} color="#b0362f" />
          </View>
        </View>
      )}

      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 18,
    color: '#123329',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 12,
    color: '#29473d',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    alignItems: 'center',
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginBottom: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    color: '#1f3029',
  },
  userInfo: {
    fontSize: 14,
    color: '#4f625a',
    marginBottom: 4,
  },
  logoutButtonWrapper: {
    marginTop: 12,
    width: '100%',
  },
  errorText: {
    marginTop: 16,
    color: '#b0362f',
    textAlign: 'center',
    maxWidth: 360,
  },
  loadingText: {
    marginTop: 12,
    color: '#29473d',
  },
});
