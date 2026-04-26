import { AppContext } from "@/context/AppContext";
import { useNavigation } from "@react-navigation/native";
import { useContext, useMemo, useState } from "react";
import { StyleSheet, TouchableOpacity, View, Text } from "react-native";
import SlideBar from "../SlideBar/SlideBar";

export default function HeaderHome() {
  const navigation = useNavigation<any>();
  const { theme, isDark, toggleTheme, objUserInfo } = useContext(AppContext);

  const loggedInName = objUserInfo?.name || null;

  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [language, setLanguage] = useState<"vi" | "en">("vi");

  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.appName}>Pick Two Pics</Text>
        <Text style={styles.appTagline}>Ghép đôi • Ghi nhớ</Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.loginBtn}
          //  onPress={() => setShowLoginModal(true)}
          activeOpacity={0.8}
        >
          {loggedInName ? (
            <View style={styles.avatarRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {loggedInName[0].toUpperCase()}
                </Text>
              </View>
              <Text style={styles.loggedName} numberOfLines={1}>
                {loggedInName}
              </Text>
            </View>
          ) : (
            <Text style={styles.loginBtnText}>🔑 Đăng nhập</Text>
          )}
        </TouchableOpacity>
        {/* <TouchableOpacity
          style={styles.themeBtn}
          onPress={toggleTheme}
          activeOpacity={0.8}
        >
          <Text style={styles.themeBtnIcon}>{isDark ? "🌙" : "☀️"}</Text>
        </TouchableOpacity> */}


        <TouchableOpacity
          style={styles.themeBtn}
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.themeBtnIcon}>{"⚙️"}</Text>
        </TouchableOpacity>

        <SlideBar
          isVisible={sidebarVisible}
          onClose={() => setSidebarVisible(false)}
          isSoundOn={isSoundOn}
          onToggleSound={() => setIsSoundOn((v) => !v)}
          language={language}
          onToggleLanguage={() => setLanguage((l) => (l === "vi" ? "en" : "vi"))}
          onLogin={() => {}}
          onLogout={() => {}}
          onOpenTerms={() => {}}
          onOpenOtherApps={() => {}}
          onOpenAbout={() => {}}
        />

      </View>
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
      width: 40,
      height: 40,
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
