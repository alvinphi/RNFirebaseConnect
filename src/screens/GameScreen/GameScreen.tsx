import React, { useCallback, useContext, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Modal,
  TextInput,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useFocusEffect } from "@react-navigation/native";
import {
  loadHistory,
  HistoryRecord,
  LevelType,
  loadLoginName,
  saveLoginName,
} from "../../utils/asyncStorage";
import { AppContext } from "../../context/AppContext";
import HeaderHome from "@/components/HeaderHome/HeaderHome";
import Banner from "@/components/Banner/Banner";
import HistoryPlayer from "@/components/HistoryPlayer/HistoryPlayer";
import HeaderGame from "@/components/HeaderGame/HeaderGame";
import GameContent from "../GameContent";

const { width } = Dimensions.get("window");

type LevelConfig = {
  key: LevelType;
  label: string;
  grid: string;
  rows: number;
  cols: number;
  pairs: number;
  accent: string;
  emoji: string;
};

const LEVELS: LevelConfig[] = [
  {
    key: "easy",
    label: "Dễ",
    grid: "4 × 6",
    rows: 6,
    cols: 4,
    pairs: 12,
    accent: "#F5A623",
    emoji: "🌟",
  },
  {
    key: "hard",
    label: "Khó",
    grid: "4 × 8",
    rows: 8,
    cols: 4,
    pairs: 16,
    accent: "#3A9DFF",
    emoji: "🔥",
  },
];

export default function GameScreen() {
  const navigation = useNavigation<any>();
  const { theme, isDark, toggleTheme } = useContext(AppContext);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loggedInName, setLoggedInName] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [inputLogin, setInputLogin] = useState("");

  // Reload history every time screen is focused (e.g. after returning from Game)
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const reloadData = async () => {
        const [historyData, loginName] = await Promise.all([
          loadHistory(),
          loadLoginName(),
        ]);
        if (!isActive) return;
        setHistory(historyData);
        setLoggedInName(loginName);
      };

      reloadData();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const handleLogin = async () => {
    const name = inputLogin.trim();
    if (name) {
      setLoggedInName(name);
      await saveLoginName(name);
      setShowLoginModal(false);
      setInputLogin("");
    }
  };

  const formatDuration = (s: number) => {
    if (s < 60) return `${s}s`;
    return `${Math.floor(s / 60)}p ${s % 60}s`;
  };

  const formatDate = (dateStr: string) => dateStr;

  const getBest = (lvl: LevelType) => {
    const filtered = history.filter((r) => r.level === lvl);
    if (!filtered.length) return null;
    return filtered.reduce((b, r) => (r.duration < b.duration ? r : b));
  };

  const levelLabel = (lvl: LevelType) => (lvl === "easy" ? "Dễ" : "Khó");

  const [showConfirmHome, setShowConfirmHome] = useState(false);

  return (
    <View
      style={[styles.root, { backgroundColor: theme.bg, ...theme.mainLayout }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />
      <SafeAreaView style={{ flex: 1 }}>
        {/* ── Header ─────────────────────────────────────────────── */}
        <HeaderGame />
        {/* ── Banner ─────────────────────────────────────────────── */}
        <GameContent />
      </SafeAreaView>

      {/*       Confirm Back to Home Modal */}
      <Modal
        visible={!!showConfirmHome}
        transparent
        animationType="slide" // đổi từ "fade" sang "slide"
        presentationStyle="pageSheet" // hoặc "overFullScreen" tùy ý
        onRequestClose={() => setShowConfirmHome(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.winBox, { padding: 24, alignItems: "center" }]}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>❓</Text>
            <Text
              style={{
                color: theme.text,
                fontSize: 17,
                fontWeight: "700",
                marginBottom: 10,
              }}
            >
              Bạn muốn hủy game và về màn hình Home?
            </Text>
            <View
              style={{
                flexDirection: "row",
                gap: 16,
                marginTop: 10,
                width: "100%",
              }}
            >
              <TouchableOpacity
                style={[
                  styles.winBtnSecondary,
                  { paddingVertical: 10, flex: 1 },
                ]}
                onPress={() => setShowConfirmHome(false)}
              >
                <Text style={styles.winBtnSecondaryText}>Không</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.winBtnPrimary, { paddingVertical: 10, flex: 1 }]}
                onPress={() => {
                  setShowConfirmHome(false);
                  navigation.goBack();
                }}
              >
                <Text style={styles.winBtnPrimaryText}>Có</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const createStyles = (theme: any) =>
  StyleSheet.create({
    root: {},

    // Win modal
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    modalOverlayTop: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-start",
    },

    winBox: {
      backgroundColor: theme.panel,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      padding: 28,
      paddingBottom: 44,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
    },
    winBoxTop: {
      backgroundColor: theme.panel,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
      padding: 28,
      paddingBottom: 44,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
    },

    winEmoji: { fontSize: 52, marginBottom: 8 },
    winTitle: {
      fontSize: 28,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 4,
    },
    winSubtitle: { fontSize: 15, color: theme.textSecondary, marginBottom: 20 },
    winStatsRow: {
      flexDirection: "row",
      width: "100%",
      marginBottom: 24,
      backgroundColor: theme.panelSoft,
      borderRadius: 16,
      overflow: "hidden",
    },
    winStat: { flex: 1, alignItems: "center", paddingVertical: 14 },
    winStatMid: {
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: theme.border,
    },
    winStatValue: { fontSize: 22, fontWeight: "800", color: theme.text },
    winStatLabel: { fontSize: 12, color: theme.textMuted, marginTop: 4 },
    winBtnSecondary: {
      flex: 1,
      backgroundColor: theme.panelStrong,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    winBtnSecondaryText: {
      color: theme.text,
      fontSize: 15,
      fontWeight: "700",
      textAlign: "center",
    },
    winBtnPrimary: {
      flex: 1,
      backgroundColor: "#F5A623",
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
    },
    winBtnPrimaryText: {
      color: theme.accentTextOn,
      fontSize: 15,
      fontWeight: "800",
      textAlign: "center",
    },
  });
