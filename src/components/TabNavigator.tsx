import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import { AppContext } from "@/context/AppContext";

// Screens (tự thay bằng màn của bạn)
import HomeScreen from "@/screens/HomeScreen/HomeScreen";
import InfoScreen from "@/screens/HomeScreen/HomeScreen";
import FavoritesScreen from "@/screens/HomeScreen/HomeScreen";
import SettingsScreen from "@/screens/HomeScreen/HomeScreen";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const { theme } = useContext(AppContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: theme?.primary || "#007AFF",
        tabBarInactiveTintColor: theme?.text || "#999",

        tabBarStyle: {
          backgroundColor: theme?.background || "#fff",
          borderTopColor: theme?.border || "#ddd",
        },

        tabBarIcon: ({ color, size }) => {
          let iconName: any;

          if (route.name === "Home") iconName = "home-outline";
          else if (route.name === "Info") iconName = "information-circle-outline";
          else if (route.name === "Favorites") iconName = "star-outline";
          else if (route.name === "Settings") iconName = "settings-outline";

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Info" component={InfoScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}