import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

type Conv = {
  id: string;
  last_message?: { content: string; created_at: string };
  other_user?: { display_name?: string; full_name?: string };
  unread_count?: number;
};

type P = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "MessagesTab">,
  NativeStackScreenProps<RootStackParamList>
>;

export function MessagesScreen({ navigation }: P) {
  const { user } = useAuth();
  const [list, setList] = useState<Conv[]>([]);
  const [loading, setLoading] = useState(true);
  const [ref, setRef] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setList([]);
      setLoading(false);
      return;
    }
    const res = await apiFetch("/conversations/");
    if (res.ok) setList((await apiJson<Conv[]>(res)) || []);
    else setList([]);
    setLoading(false);
    setRef(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  if (!user)
    return (
      <View style={s.empty}>
        <Text>Entre para ver mensagens</Text>
        <TouchableOpacity onPress={() => navigation.getParent()?.navigate("Login")}>
          <Text style={s.link}>Entrar</Text>
        </TouchableOpacity>
      </View>
    );

  return (
    <FlatList
      data={list}
      keyExtractor={(i) => i.id}
      refreshControl={<RefreshControl refreshing={ref} onRefresh={() => { setRef(true); load(); }} />}
      ListEmptyComponent={
        loading ? <ActivityIndicator style={{ margin: 40 }} /> : <Text style={s.e}>Nenhuma conversa — use o app com API backend + SQLite</Text>
      }
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={s.card}
          onPress={() =>
            navigation.getParent()?.navigate("Chat", {
              id: item.id,
              title: item.other_user?.display_name || item.other_user?.full_name || "Chat",
            })
          }
        >
          <Text style={s.name}>{item.other_user?.display_name || item.other_user?.full_name || "Usuário"}</Text>
          <Text style={s.last} numberOfLines={1}>
            {item.last_message?.content || "—"}
          </Text>
          {(item.unread_count || 0) > 0 ? <Text style={s.badge}>{item.unread_count}</Text> : null}
        </TouchableOpacity>
      )}
    />
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 14, marginBottom: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  name: { fontWeight: "800", fontSize: 16 },
  last: { color: "#64748b", marginTop: 4 },
  badge: { position: "absolute", right: 16, top: 16, backgroundColor: "#0ea5e9", color: "#fff", paddingHorizontal: 8, borderRadius: 10, overflow: "hidden" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  link: { color: "#0ea5e9", marginTop: 12, fontWeight: "700" },
  e: { textAlign: "center", color: "#94a3b8", padding: 24 },
});
