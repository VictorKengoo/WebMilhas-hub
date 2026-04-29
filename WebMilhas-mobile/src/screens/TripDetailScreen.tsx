import { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../navigation/types";

type Trip = {
  id: string;
  buyer_id: string;
  origin_code: string;
  destination_code: string;
  departure_date: string;
  status: string;
  bids_count: number;
};
type Bid = {
  id: string;
  seller_id: string;
  total_price: number;
  mileage_quantity: number;
  price_per_thousand: number;
  is_expired: boolean;
  seller?: { display_name?: string; full_name?: string };
};

type P = NativeStackScreenProps<RootStackParamList, "TripDetail">;

export function TripDetailScreen({ route, navigation }: P) {
  const { id } = route.params;
  const { user, mode } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const tRes = await apiFetch(`/trip-requests/${id}`);
      setTrip(await apiJson<Trip | null>(tRes));
      const bRes = await apiFetch(`/bids/request/${id}`);
      setBids((await apiJson<Bid[]>(bRes)) || []);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function acceptBid(bidId: string) {
    const res = await apiFetch("/bids/accept", {
      method: "POST",
      body: JSON.stringify({ bidId }),
    });
    const j = await apiJson<{ message?: string }>(res);
    if (res.ok) {
      Alert.alert("Sucesso", "Lance aceito.");
      const oid = (j as { id?: string }).id;
      if (oid) navigation.navigate("OrderDetail", { id: oid });
      load();
    } else Alert.alert("Erro", j?.message || "Falha");
  }

  if (loading || !trip)
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );

  const isBuyer = user?.id === trip.buyer_id;

  return (
    <ScrollView style={s.scroll} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={s.route}>
        {trip.origin_code} → {trip.destination_code}
      </Text>
      <Text style={s.meta}>
        {trip.departure_date} · {trip.status} · {trip.bids_count} lances
      </Text>

      {mode === "seller" && user && trip.buyer_id !== user.id && trip.status === "open" && (
        <TouchableOpacity
          style={s.btn}
          onPress={() =>
            navigation.navigate("PlaceBid", {
              tripRequestId: id,
              origin: trip.origin_code,
              dest: trip.destination_code,
            })
          }
        >
          <Text style={s.btnT}>Enviar lance</Text>
        </TouchableOpacity>
      )}

      <Text style={s.sec}>Lances</Text>
      {bids.map((b) => (
        <View key={b.id} style={s.card}>
          <Text style={s.price}>R$ {Number(b.total_price).toFixed(2)}</Text>
          <Text style={s.meta}>
            {b.mileage_quantity} milhas · R$ {Number(b.price_per_thousand).toFixed(2)}/mil
          </Text>
          <Text style={s.meta}>
            {b.seller?.display_name || b.seller?.full_name || b.seller_id.slice(0, 8)}
            {b.is_expired ? " (expirado)" : ""}
          </Text>
          {isBuyer && trip.status === "open" && !b.is_expired && (
            <TouchableOpacity style={s.btnSm} onPress={() => acceptBid(b.id)}>
              <Text style={s.btnT}>Aceitar</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
      {!bids.length ? <Text style={s.empty}>Nenhum lance ainda</Text> : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scroll: { flex: 1, backgroundColor: "#f8fafc", padding: 16 },
  route: { fontSize: 24, fontWeight: "900", color: "#0f172a" },
  meta: { color: "#64748b", marginTop: 6, fontSize: 15 },
  sec: { fontSize: 18, fontWeight: "800", marginTop: 24, marginBottom: 12, color: "#0f172a" },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  price: { fontSize: 20, fontWeight: "800", color: "#0ea5e9" },
  btn: { backgroundColor: "#0ea5e9", padding: 16, borderRadius: 14, marginTop: 16, alignItems: "center" },
  btnSm: { backgroundColor: "#0ea5e9", padding: 10, borderRadius: 10, marginTop: 10, alignItems: "center" },
  btnT: { color: "#fff", fontWeight: "800" },
  empty: { color: "#94a3b8", textAlign: "center", padding: 20 },
});
