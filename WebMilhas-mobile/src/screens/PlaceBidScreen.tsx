import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type P = NativeStackScreenProps<RootStackParamList, "PlaceBid">;

export function PlaceBidScreen({ route, navigation }: P) {
  const { tripRequestId, origin, dest } = route.params;
  const [mileage, setMileage] = useState("50000");
  const [perThousand, setPerThousand] = useState("35");
  const [ttl, setTtl] = useState("24");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const res = await apiFetch("/bids/", {
        method: "POST",
        body: JSON.stringify({
          trip_request_id: tripRequestId,
          mileage_quantity: parseInt(mileage, 10) || 0,
          price_per_thousand: parseFloat(perThousand) || 0,
          ttl_hours: Math.min(168, Math.max(1, parseInt(ttl, 10) || 24)),
        }),
      });
      const j = await apiJson<{ message?: string }>(res);
      if (res.ok) {
        Alert.alert("Lance enviado", `${origin}→${dest}`);
        navigation.goBack();
      } else Alert.alert("Erro", j?.message || "Falha");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.c} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={s.t}>Novo lance</Text>
      <Text style={s.sub}>{origin} → {dest}</Text>
      <TextInput style={s.i} value={mileage} onChangeText={setMileage} keyboardType="number-pad" placeholder="Qtd milhas" />
      <TextInput style={s.i} value={perThousand} onChangeText={setPerThousand} keyboardType="decimal-pad" placeholder="R$ por mil" />
      <TextInput style={s.i} value={ttl} onChangeText={setTtl} keyboardType="number-pad" placeholder="Validade (horas)" />
      <TouchableOpacity style={s.b} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.bt}>Enviar</Text>}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, padding: 20, backgroundColor: "#fff" },
  t: { fontSize: 22, fontWeight: "800" },
  sub: { color: "#64748b", marginBottom: 20 },
  i: { borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16 },
  b: { backgroundColor: "#0ea5e9", padding: 16, borderRadius: 14, alignItems: "center", marginTop: 8 },
  bt: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
