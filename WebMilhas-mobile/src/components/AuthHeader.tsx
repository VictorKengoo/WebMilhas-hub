import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authDark } from "../theme/authDark";

export function AuthHeader({ onBack, title }: { onBack: () => void; title?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: Math.max(insets.top, 12) }]}>
      <Pressable onPress={onBack} hitSlop={12} style={styles.back}>
        <Ionicons name="chevron-back" size={28} color={authDark.text} />
      </Pressable>
      <View style={styles.logoRow}>
        <View style={styles.planeWrap}>
          <Ionicons name="airplane" size={22} color={authDark.primary} />
        </View>
        <Text style={styles.brand}>
          <Text style={styles.brandWeb}>Web</Text>
          <Text style={styles.brandMil}>Milhas</Text>
        </Text>
      </View>
      <View style={styles.spacer} />
      {title ? <Text style={styles.titleHidden}>{title}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingBottom: 12,
    backgroundColor: authDark.bg,
  },
  back: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  logoRow: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  planeWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: authDark.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { fontSize: 18, fontWeight: "800" },
  brandWeb: { color: authDark.text },
  brandMil: { color: authDark.primary },
  spacer: { width: 44 },
  titleHidden: { display: "none" },
});
