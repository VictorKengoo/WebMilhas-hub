import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type N = { id: string; title?: string; body?: string; read?: boolean; created_at?: string };
type P = NativeStackScreenProps<RootStackParamList, "Notifications">;

export function NotificationsScreen({ navigation }: P) {
  const [list, setList] = useState<N[]>([]);
  const [ref, setRef] = useState(false);

  async function load() {
    const res = await apiFetch("/notifications/");
    setList((await apiJson<N[]>(res)) || []);
    setRef(false);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <FlatList
      data={list}
      keyExtractor={(i) => i.id}
      refreshControl={<RefreshControl refreshing={ref} onRefresh={() => { setRef(true); load(); }} />}
      ListEmptyComponent={<Text style={s.e}>Nenhuma notificação</Text>}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[s.card, !item.read && s.unread]}
          onPress={() => apiFetch(`/notifications/${item.id}/read`, { method: "POST" }).then(load)}
        >
          <Text style={s.t}>{item.title || "Aviso"}</Text>
          <Text style={s.b}>{item.body}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  unread: { borderLeftWidth: 4, borderLeftColor: "#0ea5e9" },
  t: { fontWeight: "800" },
  b: { color: "#64748b", marginTop: 4 },
  e: { textAlign: "center", color: "#94a3b8", marginTop: 40 },
});
