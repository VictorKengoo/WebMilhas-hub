import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

type P = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "ProfileTab">,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen({ navigation }: P) {
  const { user, profile, mode, setMode, logout, refreshMe } = useAuth();
  const { isDark, setDark, colors: th } = useTheme();
  const [balance, setBalance] = useState<number | null>(null);

  const loadLances = useCallback(async () => {
    const res = await apiFetch("/lances/balance");
    if (res.ok) {
      const j = await res.json();
      setBalance(typeof j === "number" ? j : null);
    }
  }, []);

  useEffect(() => {
    if (user) loadLances();
  }, [user, loadLances]);

  async function out() {
    await logout();
    navigation.getParent()?.reset({ index: 0, routes: [{ name: "Welcome" }] });
  }

  if (!user)
    return (
      <View style={[s.wrap, { backgroundColor: th.background }]}>
        <TouchableOpacity style={[s.btn, { backgroundColor: th.primary }]} onPress={() => navigation.getParent()?.navigate("Login")}>
          <Text style={s.btnT}>Entrar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.btn2, { borderColor: th.primary }]}
          onPress={() => navigation.getParent()?.navigate("Signup")}
        >
          <Text style={[s.btn2T, { color: th.primary }]}>Criar conta</Text>
        </TouchableOpacity>
      </View>
    );

  return (
    <ScrollView
      style={{ backgroundColor: th.background }}
      contentContainerStyle={s.scroll}
    >
      <Text style={[s.name, { color: th.foreground }]}>{profile?.full_name || profile?.display_name || user.email}</Text>
      <Text style={[s.email, { color: th.mutedForeground }]}>{user.email}</Text>

      <Text style={[s.sec, { color: th.foreground }]}>Aparência</Text>
      <View style={[s.themeRow, { backgroundColor: th.card, borderColor: th.border }]}>
        <View style={s.themeRowLeft}>
          <Ionicons name={isDark ? "moon" : "sunny"} size={22} color={th.primary} />
          <Text style={[s.themeRowLabel, { color: th.foreground }]}>Modo noturno</Text>
        </View>
        <Switch value={isDark} onValueChange={setDark} trackColor={{ false: th.muted, true: th.primary }} thumbColor="#fff" />
      </View>

      <Text style={[s.sec, { color: th.foreground }]}>Modo</Text>
      <View style={s.row}>
        <TouchableOpacity
          style={[
            s.chip,
            { borderColor: th.border, backgroundColor: th.card },
            mode === "buyer" && { backgroundColor: isDark ? "rgba(56,189,248,0.15)" : "#e0f2fe", borderColor: th.primary },
          ]}
          onPress={() => setMode("buyer")}
        >
          <Text style={mode === "buyer" ? [s.chipTOn, { color: th.primary }] : [s.chipT, { color: th.mutedForeground }]}>
            Comprar milhas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            s.chip,
            { borderColor: th.border, backgroundColor: th.card },
            mode === "seller" && { backgroundColor: isDark ? "rgba(56,189,248,0.15)" : "#e0f2fe", borderColor: th.primary },
          ]}
          onPress={() => setMode("seller")}
        >
          <Text style={mode === "seller" ? [s.chipTOn, { color: th.primary }] : [s.chipT, { color: th.mutedForeground }]}>
            Vender (milheiro)
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[s.sec, { color: th.foreground }]}>Carteira de lances</Text>
      {balance !== null ? (
        <Text style={[s.big, { color: th.primary }]}>{balance} lances</Text>
      ) : (
        <ActivityIndicator color={th.primary} />
      )}

      <TouchableOpacity style={s.link} onPress={() => navigation.getParent()?.navigate("Notifications")}>
        <Text style={[s.linkT, { color: th.primary }]}>Notificações</Text>
      </TouchableOpacity>
      <TouchableOpacity style={s.link} onPress={() => navigation.getParent()?.navigate("Favorites")}>
        <Text style={[s.linkT, { color: th.primary }]}>
          {mode === "seller" ? "Pedidos Favoritos" : "Vendedores Favoritos"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[s.out, { backgroundColor: isDark ? "rgba(185,28,28,0.15)" : "#fef2f2" }]}
        onPress={out}
      >
        <Text style={s.outT}>Sair</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={refreshMe}>
        <Text style={[s.small, { color: th.mutedForeground }]}>Atualizar dados</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", padding: 24 },
  scroll: { padding: 20, paddingBottom: 48 },
  name: { fontSize: 22, fontWeight: "800" },
  email: { marginTop: 4 },
  sec: { fontWeight: "800", marginTop: 24, marginBottom: 8 },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 4,
  },
  themeRowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  themeRowLabel: { fontSize: 16, fontWeight: "700" },
  row: { flexDirection: "row", gap: 10 },
  chip: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  chipT: { fontWeight: "600" },
  chipTOn: { fontWeight: "800" },
  big: { fontSize: 28, fontWeight: "900" },
  btn: { padding: 16, borderRadius: 14, alignItems: "center" },
  btnT: { color: "#fff", fontWeight: "800", fontSize: 17 },
  btn2: { marginTop: 12, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "center" },
  btn2T: { fontWeight: "700" },
  link: { marginTop: 16, paddingVertical: 12 },
  linkT: { fontWeight: "600", fontSize: 16 },
  out: { marginTop: 32, padding: 16, alignItems: "center", borderRadius: 14 },
  outT: { color: "#b91c1c", fontWeight: "800" },
  small: { textAlign: "center", marginTop: 16 },
});
