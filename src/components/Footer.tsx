import { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "@/context/AppContext";
import { useNavigation } from "@react-navigation/native";

const tabs = [
  { name: "Home", icon: "home-outline" },
  { name: "Timer", icon: "time-outline" },
];

export default function Footer() {
  const { theme } = useContext(AppContext);
  const navigation = useNavigation();

  // 👉 lấy route hiện tại
  const state = navigation.getState();
  const currentRoute = state?.routes[state?.index]?.name || "";


  const hideOnScreens = ["Timer"];

  const isHidden = hideOnScreens.includes(currentRoute);

  if (isHidden) return null;



  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-around",
        paddingVertical: 10,
        borderTopWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.background,
      }}
    >
      {tabs.map((tab) => {
        const isActive = currentRoute === tab.name;

        return (
          <TouchableOpacity
            key={tab.name}
            onPress={() => navigation.navigate(tab.name as never)}
            style={{ alignItems: "center" }}
          >
            <Ionicons
              name={tab.icon as any}
              size={22}
              color={isActive ? theme.primary : theme.text}
            />

            <Text
              style={{
                fontSize: 12,
                marginTop: 4,
                color: isActive ? theme.primary : theme.text,
              }}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}