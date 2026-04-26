import { AppContext } from "@/context/AppContext";
import { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";

import {Octicons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';

export default function TongleTheme() {
  const { theme, toggleTheme, isDark } = useContext(AppContext);
  return (
    <>
      {/* <TouchableOpacity onPress={() => toggleTheme()}>
        <View>
          {
            isDark ? 
            <Octicons name="sun" size={24} color="white" /> :
            <AntDesign name="moon" size={24} color="black" />
          }
        </View>
      </TouchableOpacity> */}
    </>
  );
}
