import { AppContext } from "@/context/AppContext";
import { useContext, useMemo } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, TextInput } from "react-native";

type ModalWinProps = {
  OpenModal?: boolean;
  setOpenModal?: React.Dispatch<React.SetStateAction<boolean>>;
  type?: "TopDown" | "BottomUp" | "Center";
  elapsed: number;
  medalText: string;
  bestTime: number | null;
  playerName: string;
  setPlayerName: React.Dispatch<React.SetStateAction<string>>;
  handleReplay: () => void;
  handleGoHome: () => void;
};

export default function ModalWin({
  OpenModal,
  setOpenModal,
  type = "TopDown",
  elapsed,
  medalText,
  bestTime,
  playerName,
  setPlayerName,
  handleReplay,
  handleGoHome,
}: ModalWinProps) {
  const { theme, isDark } = useContext(AppContext);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Modal
      visible={!!OpenModal}
      transparent
      animationType={type === "TopDown" ? "slide" : type === "BottomUp" ? "slide" : "fade"} //  "fade"/"slide" / "none"
      presentationStyle="pageSheet" // "pageSheet" / "fullScreen / "overFullScreen" / "formSheet"
      onRequestClose={() => setOpenModal && setOpenModal(false)}
    >
        <View style={styles.modalOverlayTop}>
          <View style={styles.winBoxTop}>
            <Text style={styles.winEmoji}>🎉</Text>
            <Text style={styles.winTitle}>Chúc mừng!</Text>
            <Text style={styles.winSubtitle}>
              Đã hoàn thành màn{" "}
              <Text style={{ color: theme.accent }}>
                Xuất sắc
              </Text>
              !
            </Text>

            {/* Stats */}
            <View style={styles.winStatsRow}>
              <View style={styles.winStat}>
                <Text style={styles.winStatValue}>{elapsed}s</Text>
                <Text style={styles.winStatLabel}>Thời gian</Text>
              </View>
              <View style={[styles.winStat, styles.winStatMid]}>
                <Text style={[styles.winStatValue, { fontSize: 26 }]}>
                  {medalText}
                </Text>
                <Text style={styles.winStatLabel}>Hạng</Text>
              </View>
              <View style={styles.winStat}>
                <Text style={[styles.winStatValue, { color: theme.accent }]}>
                  {bestTime !== null ? `${bestTime}s` : "--"}
                </Text>
                <Text style={styles.winStatLabel}>Kỷ lục</Text>
              </View>
            </View>

            {/* Name input */}
            <Text style={styles.nameLabel}>Nhập tên của bạn:</Text>
            <TextInput
              style={styles.nameInput}
              placeholder="Tên người chơi..."
              placeholderTextColor={theme.textMuted}
              value={playerName}
              onChangeText={setPlayerName}
              maxLength={20}
              returnKeyType="done"
            />

            {/* Buttons */}
            <View style={styles.winBtnRow}>
              <TouchableOpacity
                style={styles.winBtnSecondary}
                onPress={handleReplay}
                activeOpacity={0.85}
              >
                <Text style={styles.winBtnSecondaryText}>🔄 Chơi lại</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.winBtnPrimary}
                onPress={handleGoHome}
                activeOpacity={0.85}
              >
                <Text style={styles.winBtnPrimaryText}>🏠 Về Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
    </Modal>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    root: {},

    // Win modal appear
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
    },
    modalTopDown: { justifyContent: "flex-start" },
    modalBottomUp: { justifyContent: "flex-end" },
    modalCenter: { justifyContent: "center" },

    // Win box
    modalBox: {
      backgroundColor: theme.panel,
      padding: 28,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
    },

    modalBoxBottomUp: {
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingBottom: 40,
    },

    modalBoxTopDown: {
      paddingTop: 40,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },

    modalBoxCenter: {
      borderRadius: 28,
      marginHorizontal: 20,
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
  nameLabel: {
    alignSelf: "flex-start",
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 8,
  },
  nameInput: {
    backgroundColor: theme.panelSoft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    color: theme.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    width: "100%",
    marginBottom: 20,
  },
  winBtnRow: { flexDirection: "row", width: "100%", gap: 12 },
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
    modalTitle: {
      fontSize: 17,
      fontWeight: "700",
      lineHeight: 30,
      color: theme.text,
      marginBottom: 4,
      textAlign: "center",
    },

    btnPrimary: {
      flex: 1,
      backgroundColor: theme.bgButtonPrimary,
      borderColor: theme.border,
    },
    btnPrimaryText: {
      color: theme.colorTextPrimary,
      fontWeight: "800",
    },

    btnSecondary: {
      flex: 1,
      backgroundColor: theme.bgButtonSecondary,
      borderColor: theme.border,
    },
    btnSecondaryText: {
      color: theme.colorTextSecondary,
      fontWeight: "800",
    },
  });
