import React, { useContext } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppContext } from '../context/AppContext';
import IntroScreen from '../screens/IntroScreen';
import HomeScreen from '../screens/HomeScreen/HomeScreen';
import GameContentScreen from '../screens/GameContent';

export type RootStackParamList = {
  Intro: undefined;
  Home: undefined;
  GameContent: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { theme, isDark } = useContext(AppContext);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.background,
      card: theme.panel,
      text: theme.text,
      primary: theme.primary,
      border: theme.border,
      notification: theme.accent,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator initialRouteName="Intro" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Intro" component={IntroScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="GameContent" component={GameContentScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
