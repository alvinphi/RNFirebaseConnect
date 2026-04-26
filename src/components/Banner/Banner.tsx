import { AppContext } from "@/context/AppContext";
import { useContext, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";

type BannerProps = {
  title: string;
  content?: string;
};

export default function Banner({ title, content }: BannerProps) {
  const { theme, isDark } = useContext(AppContext);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.banner}>
      <Text style={styles.bannerTitle}>{title}</Text>
      {content && <Text style={styles.bannerDesc}>{content}</Text>}
    </View>
  );
}
const createStyles = (theme: any) =>
  StyleSheet.create({
    banner: {
      backgroundColor: theme.panel,
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 20,
    },
    bannerTitle: {
      fontSize: 17,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 8,
    },
    bannerDesc: { fontSize: 14, color: theme.textSecondary, lineHeight: 22 },
  });
