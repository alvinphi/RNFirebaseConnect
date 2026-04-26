import React, { useContext, useMemo } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppContext } from '../../context/AppContext';

type SlideBarProps = {
  isVisible: boolean;
  onClose: () => void;
};

export default function SlideBar({ isVisible, onClose }: SlideBarProps) {
  const {
    theme,
    user,
    isAuthenticated,
    isAuthLoading,
    authError,
    loginWithGoogle,
    logout,
    toggleTheme,
    isDark,
  } = useContext(AppContext);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: theme.overlay,
        },
        panel: {
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '78%',
          backgroundColor: theme.panel,
          borderLeftWidth: 1,
          borderLeftColor: theme.border,
          paddingTop: 56,
          paddingHorizontal: 16,
          paddingBottom: 26,
        },
        title: {
          color: theme.text,
          fontSize: 22,
          fontWeight: '800',
          marginBottom: 16,
        },
        profile: {
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 14,
          backgroundColor: theme.surface,
          padding: 12,
          marginBottom: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        },
        avatar: {
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: theme.primary,
          alignItems: 'center',
          justifyContent: 'center',
        },
        avatarImage: {
          width: 44,
          height: 44,
          borderRadius: 22,
        },
        avatarText: {
          color: '#FFFFFF',
          fontWeight: '800',
        },
        name: {
          color: theme.text,
          fontWeight: '700',
          fontSize: 15,
        },
        email: {
          color: theme.textMuted,
          marginTop: 2,
          fontSize: 12,
        },
        sectionTitle: {
          color: theme.textMuted,
          marginTop: 8,
          marginBottom: 8,
          fontWeight: '700',
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: 0.4,
        },
        rowButton: {
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 12,
          backgroundColor: theme.surface,
          paddingHorizontal: 12,
          paddingVertical: 11,
          marginBottom: 8,
        },
        rowText: {
          color: theme.text,
          fontWeight: '600',
          fontSize: 14,
        },
        authButton: {
          marginTop: 10,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 12,
          alignItems: 'center',
          backgroundColor: theme.primary,
        },
        authText: {
          color: '#FFFFFF',
          fontWeight: '800',
        },
        logoutButton: {
          marginTop: 10,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 12,
          alignItems: 'center',
          backgroundColor: theme.danger,
        },
        errorText: {
          color: theme.danger,
          marginTop: 10,
          fontSize: 12,
          lineHeight: 18,
        },
      }),
    [theme]
  );

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      onClose();
    } catch {
      // Error is already surfaced via authError from context
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch {
      // Error is already surfaced via authError from context
    }
  };

  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.panel}>
        <Text style={styles.title}>Slide Bar</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.profile}>
            <View style={styles.avatar}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{(user?.name || 'G')[0]}</Text>
              )}
            </View>
            <View>
              <Text style={styles.name}>{user?.name || 'Guest user'}</Text>
              <Text style={styles.email}>{user?.email || 'Please sign in with Google'}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Preferences</Text>
          <TouchableOpacity style={styles.rowButton} onPress={toggleTheme}>
            <Text style={styles.rowText}>{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Authentication</Text>
          {!isAuthenticated ? (
            <TouchableOpacity style={styles.authButton} onPress={handleLogin} disabled={isAuthLoading}>
              <Text style={styles.authText}>{isAuthLoading ? 'Signing in...' : 'Login with Google'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} disabled={isAuthLoading}>
              <Text style={styles.authText}>{isAuthLoading ? 'Signing out...' : 'Logout'}</Text>
            </TouchableOpacity>
          )}

          {!!authError && <Text style={styles.errorText}>{authError}</Text>}
        </ScrollView>
      </View>
    </Modal>
  );
}
