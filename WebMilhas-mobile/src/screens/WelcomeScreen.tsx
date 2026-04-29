import { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Platform,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { useTheme } from "../context/ThemeContext";

type P = NativeStackScreenProps<RootStackParamList, "Welcome">;

const FLOATING = [
  { name: "airplane" as const, size: 24, top: "8%", left: "6%" },
  { name: "globe-outline" as const, size: 28, top: "14%", left: "78%" },
  { name: "location-outline" as const, size: 20, top: "22%", left: "12%" },
  { name: "ticket-outline" as const, size: 22, top: "28%", left: "85%" },
  { name: "card-outline" as const, size: 24, top: "38%", left: "8%" },
  { name: "star-outline" as const, size: 18, top: "44%", left: "72%" },
  { name: "compass-outline" as const, size: 26, top: "52%", left: "18%" },
  { name: "cloud-outline" as const, size: 24, top: "58%", left: "80%" },
  { name: "briefcase-outline" as const, size: 22, top: "66%", left: "10%" },
  { name: "airplane-outline" as const, size: 28, top: "72%", left: "76%" },
  { name: "navigate-outline" as const, size: 20, top: "18%", left: "44%" },
  { name: "earth-outline" as const, size: 22, top: "48%", left: "50%" },
];

function FloatingIconDrift({
  item,
  index,
  iconColor,
}: {
  item: (typeof FLOATING)[0];
  index: number;
  iconColor: string;
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const distance = 56 + (index % 7) * 10;
    const duration = 9000 + (index % 9) * 1100;
    let cancelled = false;
    const step = () => {
      if (cancelled) return;
      translateX.setValue(0);
      Animated.timing(translateX, {
        toValue: distance,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && !cancelled) step();
      });
    };
    const t = setTimeout(step, index * 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
      translateX.stopAnimation();
    };
  }, [translateX, index]);
  return (
    <View style={[styles.floatIcon, { top: item.top as `${number}%`, left: item.left as `${number}%` }]}>
      <Animated.View style={{ transform: [{ translateX }] }}>
        <Ionicons name={item.name} size={item.size} color={iconColor} style={{ opacity: 0.28 }} />
      </Animated.View>
    </View>
  );
}

export function WelcomeScreen({ navigation }: P) {
  const { width, height } = useWindowDimensions();
  const { isDark, toggleTheme, colors: th } = useTheme();

  const gradient = useMemo(
    () =>
      isDark
        ? (["#0f172a", "#0c0e12", "#020617"] as const)
        : (["#E8F4FC", colors.background, "#FFFFFF"] as const),
    [isDark]
  );

  const brandWebColor = isDark ? "#f1f5f9" : "#141922";
  const logoBg = isDark ? th.card : "#FFFFFF";
  const outlineBg = isDark ? "rgba(30,41,59,0.9)" : "rgba(255,255,255,0.85)";
  const outlineBorder = isDark ? th.border : colors.border;

  return (
    <View style={[styles.root, { backgroundColor: th.background }]}>
      <LinearGradient colors={[...gradient]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            top: height * 0.18,
            left: -width * 0.2,
            width: width * 0.55,
            height: width * 0.55,
            backgroundColor: th.primaryMuted,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            bottom: height * 0.22,
            right: -width * 0.15,
            width: width * 0.6,
            height: width * 0.6,
            backgroundColor: th.accentMuted,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            top: height * 0.4,
            left: width * 0.15,
            width: width * 0.85,
            height: width * 0.85,
            backgroundColor: isDark ? "rgba(56,189,248,0.05)" : "rgba(14,165,233,0.04)",
          },
        ]}
      />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {FLOATING.map((item, i) => (
          <FloatingIconDrift key={i} item={item} index={i} iconColor={th.primary} />
        ))}
      </View>

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <View style={{ width: 48 }} />
          <Pressable
            onPress={toggleTheme}
            style={({ pressed }) => [
              styles.themeBtn,
              { backgroundColor: isDark ? th.card : "rgba(255,255,255,0.95)", borderColor: th.border },
              pressed && { opacity: 0.85 },
            ]}
            accessibilityLabel={isDark ? "Modo claro" : "Modo escuro"}
          >
            <Ionicons
              name={isDark ? "sunny-outline" : "moon-outline"}
              size={24}
              color={th.primary}
            />
            <Text style={[styles.themeLabel, { color: th.mutedForeground }]}>
              {isDark ? "Claro" : "Noturno"}
            </Text>
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.centerBlock}>
            <View
              style={[
                styles.logoCard,
                {
                  backgroundColor: logoBg,
                  borderColor: th.primary,
                },
              ]}
            >
              <Ionicons name="airplane" size={56} color={th.primary} />
            </View>
            <View style={styles.brandRow}>
              <Text style={[styles.brandWeb, { color: brandWebColor }]}>Web</Text>
              <Text style={[styles.brandMilhas, { color: th.primary }]}>Milhas</Text>
            </View>
            <Text style={[styles.subtitle, { color: th.mutedForeground }]}>
              Compre e venda milhas com segurança. Lance nos pedidos ou publique seu trecho.
            </Text>
          </View>
          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.btnPrimary,
                { backgroundColor: th.primary },
                pressed && styles.pressed,
              ]}
              onPress={() => navigation.navigate("Signup")}
            >
              <Text style={[styles.btnPrimaryText, { color: isDark ? "#0c0e12" : "#fff" }]}>
                Criar conta
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.btnOutline,
                {
                  borderColor: outlineBorder,
                  backgroundColor: outlineBg,
                },
                pressed && styles.pressed,
              ]}
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={[styles.btnOutlineText, { color: th.foreground }]}>Entrar</Text>
            </Pressable>
            <Text style={[styles.terms, { color: th.mutedForeground }]}>
              Ao continuar, você concorda com nossos{" "}
              <Text style={[styles.termsLink, { color: th.primary }]}>Termos de Uso</Text>
              {" e "}
              <Text style={[styles.termsLink, { color: th.primary }]}>Política de Privacidade</Text>.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  blob: { position: "absolute", borderRadius: 9999 },
  floatIcon: { position: "absolute" },
  safe: { flex: 1, zIndex: 10 },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  themeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeLabel: { fontSize: 14, fontWeight: "700" },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 28 : 20,
    justifyContent: "space-between",
    minHeight: "88%",
  },
  centerBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 16,
  },
  logoCard: {
    width: 112,
    height: 112,
    borderRadius: 24,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 16 },
      android: { elevation: 8 },
    }),
  },
  brandRow: { flexDirection: "row", alignItems: "baseline", marginBottom: 12 },
  brandWeb: { fontSize: 40, fontWeight: "800", letterSpacing: -1.2 },
  brandMilhas: { fontSize: 40, fontWeight: "800", letterSpacing: -1.2 },
  subtitle: { fontSize: 17, lineHeight: 26, textAlign: "center", maxWidth: 320, paddingHorizontal: 8 },
  actions: { gap: 12, paddingTop: 8 },
  btnPrimary: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 14 },
      android: { elevation: 6 },
    }),
  },
  btnPrimaryText: { fontSize: 18, fontWeight: "700" },
  btnOutline: { height: 56, borderRadius: 16, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  btnOutlineText: { fontSize: 18, fontWeight: "700" },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  terms: { fontSize: 11, textAlign: "center", lineHeight: 17, marginTop: 16, paddingHorizontal: 8 },
  termsLink: { fontWeight: "600" },
});
