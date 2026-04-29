import { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type Seller = {
  id: string;
  full_name?: string | null;
  display_name?: string | null;
  reputation_score?: number;
  total_sales?: number;
  total_reviews?: number;
  active_listings_count?: number;
};

type Sort = "rating" | "sales" | "reviews" | "active";
const sorts: { id: Sort; label: string }[] = [
  { id: "rating", label: "Avaliação" },
  { id: "sales", label: "Vendas" },
  { id: "reviews", label: "Avaliações" },
  { id: "active", label: "Ativos" },
];

type P = NativeStackScreenProps<RootStackParamList, "Sellers">;

export function SellersScreen({ navigation }: P) {
  const [sort, setSort] = useState<Sort>("rating");
  const [list, setList] = useState<Seller[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await apiFetch(`/profile/sellers?sort=${sort}`);
    setList((await apiJson<Seller[]>(res)) || []);
    setRefreshing(false);
  }, [sort]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <FlatList
      data={list}
      keyExtractor={(i) => i.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      ListHeaderComponent={
        <View>
          <Text style={s.h}>Vendedores</Text>
          <Text style={s.sub}>Explore reputação e peça cotação no fluxo oficial</Text>
          <View style={s.sorts}>
            {sorts.map((opt) => (
              <TouchableOpacity key={opt.id} style={[s.chip, sort === opt.id && s.chipOn]} onPress={() => setSort(opt.id)}>
                <Text style={[s.chipT, sort === opt.id && s.chipTOn]}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={s.e}>Nenhum vendedor encontrado</Text>}
      renderItem={({ item }) => {
        const name = item.display_name || item.full_name || "Vendedor";
        return (
          <View style={s.card}>
            <Text style={s.name}>{name}</Text>
            <Text style={s.meta}>
              ⭐ {(item.reputation_score || 0).toFixed(1)} · {item.total_sales || 0} vendas · {item.active_listings_count || 0} ativos
            </Text>
            <View style={s.actions}>
              <TouchableOpacity style={s.btn2} onPress={() => navigation.navigate("MainTabs")}>
                <Text style={s.btn2T}>Ver anúncios</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.btn} onPress={() => navigation.navigate("MainTabs")}>
                <Text style={s.btnT}>Solicitar cotação</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }}
    />
  );
}

const s = StyleSheet.create({
  h: { fontSize: 22, fontWeight: "800", color: "#0f172a" },
  sub: { color: "#64748b", marginTop: 4, marginBottom: 12 },
  sorts: { flexDirection: "row", gap: 8, marginBottom: 12, flexWrap: "wrap" },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: "#e2e8f0" },
  chipOn: { backgroundColor: "#0ea5e9" },
  chipT: { color: "#334155", fontWeight: "600" },
  chipTOn: { color: "#fff", fontWeight: "800" },
  card: { backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0", padding: 14, marginBottom: 10 },
  name: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  meta: { color: "#64748b", marginTop: 6 },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
  btn: { flex: 1, backgroundColor: "#0ea5e9", padding: 12, borderRadius: 10, alignItems: "center" },
  btnT: { color: "#fff", fontWeight: "800" },
  btn2: { flex: 1, borderWidth: 1, borderColor: "#0ea5e9", padding: 12, borderRadius: 10, alignItems: "center" },
  btn2T: { color: "#0ea5e9", fontWeight: "700" },
  e: { textAlign: "center", marginTop: 32, color: "#94a3b8" },
});
