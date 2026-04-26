import { AppContext } from "@/context/AppContext";
import { useContext, useMemo } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";

type ModalCustomProps = {
  title: string;
  OpenModal?: boolean;
  setOpenModal?: React.Dispatch<React.SetStateAction<boolean>>;
  type?: "TopDown" | "BottomUp" | "Center";
  icon?: string;
  actionOk?: () => void;
};

export default function ModalCustom({
  title,
  OpenModal,
  setOpenModal,
  type = "TopDown",
  icon = "❓",
  actionOk = () => navigation.back(),
}: ModalCustomProps) {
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
      <View style={[styles.modalOverlay, styles[`modal${type}`]]}>
        <View style={[styles.modalBox, styles[`modalBox${type}`]]}>
          <Text style={{ fontSize: 32, marginBottom: 8 }}>{icon}</Text>
          <Text 
            style={[styles.modalTitle]}
          >
            {title}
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
              style={[styles.btnSecondary, { ...theme.button }]}
              onPress={() => setOpenModal && setOpenModal(false)}
            >
              <Text style={styles.btnSecondaryText}>Không</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnPrimary, { ...theme.button }]}
              onPress={() => {
                setOpenModal && setOpenModal(false);
                actionOk();
              }}
            >
              <Text style={styles.btnPrimaryText}>Có</Text>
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

    winEmoji: { fontSize: 52, marginBottom: 8 },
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
