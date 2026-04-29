import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type P = NativeStackScreenProps<RootStackParamList, "OrderDetail">;

export function OrderDetailScreen({ route }: P) {
  const [o, setO] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    (async () => {
      const res = await apiFetch(`/orders/${route.params.id}`);
      setO((await apiJson(res)) || null);
    })();
  }, [route.params.id]);

  if (!o)
    return (
      <View style={s.c}>
        <ActivityIndicator color="#0ea5e9" />
      </View>
    );

  const tr = o.trip_request as Record<string, string> | undefined;
  return (
    <ScrollView style={s.scroll}>
      <Text style={s.t}>Pedido</Text>
      <Text style={s.meta}>Status: {String(o.status)}</Text>
      {tr && (
        <Text style={s.route}>
          {tr.origin_code} → {tr.destination_code}
        </Text>
      )}
      <Text style={s.meta}>Total: R$ {String(o.total_price ?? "—")}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, justifyContent: "center", alignItems: "center" },
  scroll: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  t: { fontSize: 22, fontWeight: "800" },
  route: { fontSize: 18, fontWeight: "800", marginTop: 16 },
  meta: { color: "#64748b", marginTop: 8 },
});
