import React, { useContext, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppContext } from '../../context/AppContext';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Intro'>;

export default function IntroScreen() {
  const navigation = useNavigation<Nav>();
  const { theme } = useContext(AppContext);
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 5000);

    return () => clearTimeout(timer);
  }, [fadeAnim, floatAnim, navigation]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flex: 1,
          backgroundColor: theme.background,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
        },
        orb: {
          position: 'absolute',
          width: 260,
          height: 260,
          borderRadius: 130,
          backgroundColor: theme.primary,
          opacity: 0.12,
          top: -40,
          right: -60,
        },
        card: {
          width: '100%',
          borderRadius: 28,
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          paddingVertical: 40,
          paddingHorizontal: 24,
          alignItems: 'center',
        },
        logo: {
          fontSize: 56,
          marginBottom: 16,
        },
        title: {
          fontSize: 28,
          fontWeight: '800',
          color: theme.text,
          textAlign: 'center',
        },
        subtitle: {
          marginTop: 10,
          fontSize: 15,
          color: theme.textMuted,
          textAlign: 'center',
          lineHeight: 22,
        },
        loading: {
          marginTop: 24,
          fontSize: 14,
          color: theme.secondary,
          letterSpacing: 0.4,
          fontWeight: '600',
        },
      }),
    [theme]
  );

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 8],
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.orb} />
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
        <View style={styles.card}>
          <Text style={styles.logo}>📝</Text>
          <Text style={styles.title}>Todo Studio</Text>
          <Text style={styles.subtitle}>
            Quan ly cong viec thong minh, dong bo theo tung tai khoan va bao mat tren Firebase.
          </Text>
          <Text style={styles.loading}>Dang khoi dong...</Text>
        </View>
      </Animated.View>
    </View>
  );
}
