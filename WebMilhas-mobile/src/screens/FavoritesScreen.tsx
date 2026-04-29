import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../navigation/types";

type Fav = {
  listing_id?: string;
  listing?: {
    id: string;
    title?: string;
    price_total?: number;
    seller?: { id: string; full_name?: string; display_name?: string };
  };
};
type TripReq = { id: string; origin_code: string; destination_code: string; departure_date: string; bids_count: number };
type P = NativeStackScreenProps<RootStackParamList, "Favorites">;

export function FavoritesScreen({ navigation }: P) {
  const { mode } = useAuth();
  const [list, setList] = useState<Fav[]>([]);
  const [requests, setRequests] = useState<TripReq[]>([]);
  const [ref, setRef] = useState(false);

  async function load() {
    if (mode === "seller") {
      const res = await apiFetch("/trip-requests/open");
      setRequests((await apiJson<TripReq[]>(res)) || []);
      setList([]);
    } else {
      const res = await apiFetch("/favorites/");
      setList((await apiJson<Fav[]>(res)) || []);
      setRequests([]);
    }
    setRef(false);
  }

  useEffect(() => {
    load();
  }, []);

  const sellerMap = new Map<string, { id: string; name: string }>();
  for (const f of list) {
    const s = f.listing?.seller;
    if (s?.id && !sellerMap.has(s.id)) sellerMap.set(s.id, { id: s.id, name: s.display_name || s.full_name || "Vendedor" });
  }
  const sellers = Array.from(sellerMap.values());

  return (
    <FlatList
      data={mode === "seller" ? requests : sellers}
      keyExtractor={(_, i) => String(i)}
      refreshControl={<RefreshControl refreshing={ref} onRefresh={() => { setRef(true); load(); }} />}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Text style={s.h}>{mode === "seller" ? "Pedidos Favoritos" : "Vendedores Favoritos"}</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={s.emptyWrap}>
          <Text style={s.e}>Nenhum favorito</Text>
          <TouchableOpacity
            style={s.btn}
            onPress={() => {
              if (mode === "seller") navigation.navigate("MainTabs");
              else navigation.navigate("Sellers");
            }}
          >
            <Text style={s.btnT}>{mode === "seller" ? "Ver Pedidos" : "Explorar Vendedores"}</Text>
          </TouchableOpacity>
        </View>
      }
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => {
        if (mode === "seller") {
          const req = item as TripReq;
          return (
            <TouchableOpacity style={s.card} onPress={() => navigation.navigate("TripDetail", { id: req.id })}>
              <Text style={s.t}>
                {req.origin_code} → {req.destination_code}
              </Text>
              <Text style={s.p}>{req.departure_date} · {req.bids_count} lances</Text>
            </TouchableOpacity>
          );
        }
        const seller = item as { id: string; name: string };
        return (
          <TouchableOpacity style={s.card} onPress={() => navigation.navigate("Sellers")}>
            <Text style={s.t}>{seller.name}</Text>
            <Text style={s.p}>Toque para explorar vendedores</Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}

const s = StyleSheet.create({
  h: { fontSize: 22, fontWeight: "800", color: "#0f172a" },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  t: { fontWeight: "800", fontSize: 16 },
  p: { color: "#0ea5e9", marginTop: 6, fontWeight: "700" },
  emptyWrap: { alignItems: "center", marginTop: 30 },
  e: { textAlign: "center", color: "#94a3b8", marginBottom: 12 },
  btn: { backgroundColor: "#0ea5e9", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  btnT: { color: "#fff", fontWeight: "800" },
});
