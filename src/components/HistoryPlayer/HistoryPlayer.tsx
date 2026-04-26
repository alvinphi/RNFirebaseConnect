import { AppContext } from "@/context/AppContext";
import { useContext, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";

type HistoryPlayerProps = {
  title: string;
  history: HistoryRecord[];
};

export type HistoryRecord = {
  id: string;
  name: string;
  level: string;
  score: number;
  duration: number; // seconds
  date: string; // e.g. "04/04/2026"
};

export default function HistoryPlayer({ title, history }: HistoryPlayerProps) {
  const { theme, isDark } = useContext(AppContext);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const formatDuration = (s: number) => {
    if (s < 60) return `${s}s`;
    return `${Math.floor(s / 60)}p ${s % 60}s`;
  };

  const formatDate = (dateStr: string) => dateStr;

  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHead]}>
          <Text style={[styles.cell, styles.headText, { flex: 1.5 }]}>Tên</Text>
          <Text style={[styles.cell, styles.headText, { flex: 0.8 }]}>
            Độ khó
          </Text>
          <Text style={[styles.cell, styles.headText, { flex: 0.9 }]}>
            Điểm
          </Text>
          <Text style={[styles.cell, styles.headText, { flex: 1.0 }]}>
            Thời gian
          </Text>
          <Text style={[styles.cell, styles.headText, { flex: 1.1 }]}>
            Ngày
          </Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyRow}>
            <Text style={styles.emptyText}>
              Chưa có dữ liệu – hãy bắt đầu chơi!
            </Text>
          </View>
        ) : (
          history.slice(0, 20).map((r, i) => (
            <View
              key={r.id}
              style={[styles.tableRow, i % 2 === 1 && styles.tableRowAlt]}
            >
              <Text
                style={[styles.cell, styles.cellText, { flex: 1.5 }]}
                numberOfLines={1}
              >
                {r.name}
              </Text>
              <Text style={[styles.cell, styles.cellText, { flex: 0.8 }]}>
                {r.level}
              </Text>
              <Text style={[styles.cell, styles.cellText, { flex: 0.9 }]}>
                {r.score}
              </Text>
              <Text style={[styles.cell, styles.cellText, { flex: 1.0 }]}>
                {formatDuration(r.duration)}
              </Text>
              <Text
                style={[styles.cell, styles.cellText, { flex: 1.1 }]}
                numberOfLines={1}
              >
                {formatDate(r.date)}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
const createStyles = (theme: any) =>
  StyleSheet.create({
    sectionTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: theme.text,
      marginTop: 22,
      marginBottom: 14,
    },

    // History table
    table: {
      backgroundColor: theme.panel,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.border,
    },
    tableRow: {
      flexDirection: "row",
      paddingVertical: 11,
      paddingHorizontal: 12,
      alignItems: "center",
    },
    tableRowAlt: { backgroundColor: theme.panelAlt },
    tableHead: {
      backgroundColor: theme.panelStrong,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderStrong,
    },
    headText: { color: theme.accentText, fontSize: 12, fontWeight: "700" },
    cell: { fontSize: 13, paddingHorizontal: 2 },
    cellText: { color: theme.textSecondary },
    emptyRow: { paddingVertical: 24, alignItems: "center" },
    emptyText: { color: theme.textFaint, fontSize: 14 },
  });
