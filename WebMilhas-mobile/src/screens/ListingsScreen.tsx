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
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

type Listing = {
  id: string;
  title?: string;
  price_total: number;
  origin_code?: string;
  destination_code?: string;
  listing_type?: string;
};

type P = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "ExploreTab">,
  NativeStackScreenProps<RootStackParamList>
>;

export function ListingsScreen({ navigation }: P) {
  const [list, setList] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [ref, setRef] = useState(false);

  const load = useCallback(async () => {
    const res = await apiFetch("/listings?status=active");
    setList((await apiJson<Listing[]>(res)) || []);
    setLoading(false);
    setRef(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <FlatList
      data={list}
      keyExtractor={(i) => i.id}
      refreshControl={<RefreshControl refreshing={ref} onRefresh={() => { setRef(true); load(); }} />}
      ListHeaderComponent={<Text style={s.h}>Anúncios</Text>}
      ListEmptyComponent={loading ? <ActivityIndicator style={{ margin: 40 }} /> : <Text style={s.e}>Nenhum anúncio</Text>}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <TouchableOpacity style={s.card} onPress={() => navigation.getParent()?.navigate("ListingDetail", { id: item.id })}>
          <Text style={s.title}>{item.title || `${item.origin_code}-${item.destination_code}`}</Text>
          <Text style={s.price}>R$ {Number(item.price_total).toFixed(2)}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const s = StyleSheet.create({
  h: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: "#0f172a" },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  title: { fontWeight: "700", fontSize: 16, color: "#0f172a" },
  price: { color: "#0ea5e9", fontWeight: "800", marginTop: 6, fontSize: 18 },
  e: { textAlign: "center", color: "#94a3b8", marginTop: 40 },
});
