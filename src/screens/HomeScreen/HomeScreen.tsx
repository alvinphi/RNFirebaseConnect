import React, { useContext, useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppContext } from '../../context/AppContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import SlideBar from '../../components/SlideBar/SlideBar';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const HOME_ITEMS = [
  {
    id: 'todo',
    title: 'Todo App',
    subtitle: 'Quan ly cong viec theo tai khoan Firebase',
    badge: 'Live',
  },
  {
    id: 'notes',
    title: 'Quick Notes',
    subtitle: 'Luu y tuong nhanh trong ngay',
    badge: 'Soon',
  },
  {
    id: 'habit',
    title: 'Habit Tracker',
    subtitle: 'Theo doi thoi quen moi ngay',
    badge: 'Soon',
  },
];

export default function HomeScreen() {
  const { theme, user } = useContext(AppContext);
  const navigation = useNavigation<Nav>();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flex: 1,
          backgroundColor: theme.background,
        },
        safe: {
          flex: 1,
          paddingHorizontal: 18,
          paddingTop: 12,
        },
        header: {
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 20,
          padding: 16,
          marginBottom: 16,
        },
        headerTop: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        menuBtn: {
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: theme.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: theme.border,
        },
        menuText: {
          color: theme.text,
          fontSize: 20,
          fontWeight: '700',
        },
        title: {
          marginTop: 14,
          fontSize: 24,
          fontWeight: '800',
          color: theme.text,
        },
        subtitle: {
          marginTop: 8,
          color: theme.textMuted,
          fontSize: 14,
          lineHeight: 20,
        },
        listContent: {
          paddingBottom: 20,
        },
        itemCard: {
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 18,
          padding: 16,
          marginBottom: 12,
        },
        itemRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        itemTitle: {
          color: theme.text,
          fontSize: 18,
          fontWeight: '700',
        },
        itemSubtitle: {
          marginTop: 6,
          color: theme.textMuted,
          fontSize: 13,
        },
        badge: {
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
        },
        badgeText: {
          color: theme.secondary,
          fontSize: 11,
          fontWeight: '700',
        },
      }),
    [theme]
  );

  const openItem = (id: string) => {
    if (id === 'todo') {
      navigation.navigate('GameContent');
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.itemTitle}>Workspace</Text>
            <TouchableOpacity style={styles.menuBtn} onPress={() => setSidebarVisible(true)}>
              <Text style={styles.menuText}>=</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.title}>Xin chao {user?.name || 'Guest'}</Text>
          <Text style={styles.subtitle}>
            Chon mot muc ben duoi de mo module. Todo App da san sang voi CRUD va dong bo Firestore.
          </Text>
        </View>

        <FlatList
          data={HOME_ITEMS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.itemCard} onPress={() => openItem(item.id)} activeOpacity={0.85}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              </View>
              <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>

      <SlideBar isVisible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
    </View>
  );
}
