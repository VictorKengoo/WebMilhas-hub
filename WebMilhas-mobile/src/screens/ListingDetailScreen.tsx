import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type P = NativeStackScreenProps<RootStackParamList, "ListingDetail">;

export function ListingDetailScreen({ route }: P) {
  const [L, setL] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    (async () => {
      const res = await apiFetch(`/listings/${route.params.id}`);
      setL((await apiJson(res)) || null);
    })();
  }, [route.params.id]);

  if (!L)
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator color="#0ea5e9" />
      </View>
    );

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 20, fontWeight: "800" }}>{String(L.title || "Anúncio")}</Text>
      <Text style={{ fontSize: 22, color: "#0ea5e9", fontWeight: "800", marginTop: 12 }}>
        R$ {Number(L.price_total).toFixed(2)}
      </Text>
      <Text style={{ color: "#64748b", marginTop: 16 }}>{JSON.stringify(L.seller || {}, null, 0).slice(0, 200)}</Text>
    </ScrollView>
  );
}
