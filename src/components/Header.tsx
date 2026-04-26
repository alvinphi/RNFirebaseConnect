import { View, Text, TouchableOpacity } from "react-native";
import TongleTheme from "./TongleTheme";

export default function Header({ title, navigation }: any) {
  return (
    <View style={{ flexDirection: "row", padding: 16 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text>{"< Back"}</Text>
      </TouchableOpacity>
      <Text style={{ marginLeft: 16, fontWeight: "bold" }}>
        {title}
      </Text>
      {/* <TongleTheme /> */}
    </View>
  );
}