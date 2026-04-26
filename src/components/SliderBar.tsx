import { AppContext } from "@/context/AppContext";
import { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";


export default function SliderBar({ title, navigation }: any) {
  const { theme, toggleTheme, isDark } = useContext(AppContext);
    
  return (
    <View style={{ flexDirection: "row", padding: 16 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text>{"Home"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text>{"About"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text>{"Best"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text>{"Settings"}</Text>
      </TouchableOpacity>
    </View>
  );
}
