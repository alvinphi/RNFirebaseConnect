import { AppContext } from "@/context/AppContext";
import { useNavigation } from "@react-navigation/native";
import { useContext, useMemo, useState } from "react";
import { StyleSheet, TouchableOpacity, View, Text } from "react-native";
import ModalCustom from "../ModalCustom/ModalCustom";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function HeaderGame() {
  const navigation = useNavigation<any>();
  const { theme, isDark, toggleTheme, objUserInfo } = useContext(AppContext);

  const [showConfirmHome, setShowConfirmHome] = useState(false);

  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.header}>
      <View>
        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          onPress={() => setShowConfirmHome(true)}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 18, color: theme.accent }}>
            <Ionicons
              name="arrow-back-circle-outline"
              size={30}
              color={theme.borderStrong}
            />
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsRow}>
        <View style={styles.loginBtn}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}></Text>
            </View>
            <Text style={styles.loggedName} numberOfLines={1}>
              Top : 100
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.themeBtn}
          onPress={toggleTheme}
          activeOpacity={0.8}
        >
          <Text style={styles.themeBtnIcon}>{"⚙️"}</Text>
        </TouchableOpacity>
      </View>
      <ModalCustom
        OpenModal={showConfirmHome}
        setOpenModal={setShowConfirmHome}
        title={"Bạn muốn hủy game và về màn hình Home?"}
        actionOk={() => navigation.navigate("Home")}
      />
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingBottom: 10,
    },
    appName: { fontSize: 22, fontWeight: "800", color: theme.text },
    appTagline: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
    actionsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    themeBtn: {
      width: 30,
      height: 30,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.panel,
      borderWidth: 1,
      borderColor: theme.border,
    },
    themeBtnIcon: { fontSize: 18 },
    loginBtn: {
      backgroundColor: theme.panel,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
      maxWidth: 160,
    },
    loginBtnText: { fontSize: 14, color: theme.accentText, fontWeight: "600" },
    avatarRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    avatar: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: "#F5A623",
      alignItems: "center",
      justifyContent: "center",
    },
    avatarLetter: {
      fontSize: 13,
      fontWeight: "800",
      color: theme.avatarLetter,
    },
    loggedName: {
      fontSize: 14,
      color: theme.text,
      fontWeight: "600",
      maxWidth: 100,
    },
  });
