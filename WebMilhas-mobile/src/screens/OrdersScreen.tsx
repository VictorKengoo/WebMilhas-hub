import { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from "react-native";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

type Order = {
  id: string;
  status: string;
  total_price?: number;
  trip_request?: {
    origin_code: string;
    destination_code: string;
    departure_date: string;
  };
};

type P = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "OrdersTab">,
  NativeStackScreenProps<RootStackParamList>
>;

export function OrdersScreen({ navigation }: P) {
  const { user } = useAuth();
  const [list, setList] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ref, setRef] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setList([]);
      setLoading(false);
      return;
    }
    const res = await apiFetch("/orders/my?role=buyer");
    if (res.ok) setList((await apiJson<Order[]>(res)) || []);
    setLoading(false);
    setRef(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  if (!user)
    return (
      <View style={s.empty}>
        <Text style={s.emptyT}>Entre para ver pedidos</Text>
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
        loading ? <ActivityIndicator style={{ marginTop: 40 }} color="#0ea5e9" /> : <Text style={s.emptyT}>Nenhum pedido</Text>
      }
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      renderItem={({ item }) => (
        <TouchableOpacity style={s.card} onPress={() => navigation.getParent()?.navigate("OrderDetail", { id: item.id })}>
          <Text style={s.route}>
            {item.trip_request?.origin_code} → {item.trip_request?.destination_code}
          </Text>
          <Text style={s.meta}>{item.status} · R$ {item.total_price ?? "—"}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  route: { fontSize: 17, fontWeight: "800", color: "#0f172a" },
  meta: { color: "#64748b", marginTop: 4 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  emptyT: { color: "#64748b", marginBottom: 12 },
  link: { color: "#0ea5e9", fontWeight: "700", fontSize: 16 },
});
