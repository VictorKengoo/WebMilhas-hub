import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

type TripReq = {
  id: string;
  origin_code: string;
  destination_code: string;
  departure_date: string;
  status: string;
  bids_count: number;
};

type P = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "HomeTab">,
  NativeStackScreenProps<RootStackParamList>
>;

export function BuyerHomeScreen({ navigation }: P) {
  const { user, profile, mode } = useAuth();
  const [myList, setMyList] = useState<TripReq[]>([]);
  const [openList, setOpenList] = useState<TripReq[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (mode === "seller") {
        const r = await apiFetch("/trip-requests/open");
        setOpenList((await apiJson<TripReq[]>(r)) || []);
        setMyList([]);
      } else {
        if (user) {
          const r = await apiFetch("/trip-requests/my");
          setMyList((await apiJson<TripReq[]>(r)) || []);
        } else setMyList([]);
        setOpenList([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, mode]);

  useEffect(() => {
    load();
  }, [user, mode]);

  const [origin, setOrigin] = useState("GRU");
  const [originName, setOriginName] = useState("São Paulo");
  const [dest, setDest] = useState("FOR");
  const [destName, setDestName] = useState("Fortaleza");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [passengers, setPassengers] = useState("1");
  const [creating, setCreating] = useState(false);

  async function createRequest() {
    if (!user) {
      navigation.getParent()?.navigate("Login");
      return;
    }
    setCreating(true);
    try {
      const res = await apiFetch("/trip-requests/", {
        method: "POST",
        body: JSON.stringify({
          origin_code: origin.toUpperCase(),
          origin_name: originName,
          destination_code: dest.toUpperCase(),
          destination_name: destName,
          departure_date: date,
          is_round_trip: false,
          passengers: Math.max(1, parseInt(passengers, 10) || 1),
          cabin_class: "economy",
          trip_type: "nacional",
        }),
      });
      if (res.ok) {
        await load();
        const j = await apiJson<{ id?: string }>(res);
        if (j?.id) navigation.getParent()?.navigate("TripDetail", { id: j.id });
      }
    } finally {
      setCreating(false);
    }
  }

  if (mode === "seller") {
    return (
      <ScrollView
        style={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <Text style={s.h1}>Oportunidades abertas</Text>
        <Text style={s.sub}>Pedidos de cotação — envie seu lance</Text>
        {loading && !openList.length ? <ActivityIndicator style={{ marginTop: 24 }} /> : null}
        {openList.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={s.card}
            onPress={() => navigation.getParent()?.navigate("TripDetail", { id: t.id })}
          >
            <Text style={s.route}>
              {t.origin_code} → {t.destination_code}
            </Text>
            <Text style={s.meta}>
              {t.departure_date} · {t.bids_count} lances
            </Text>
          </TouchableOpacity>
        ))}
        {!loading && !openList.length ? <Text style={s.empty}>Nenhum pedido aberto</Text> : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={s.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <Text style={s.h1}>
        {user ? `Olá, ${profile?.full_name?.split(" ")[0] || "Viajante"}` : "WebMilhas"}
      </Text>
      <Text style={s.sub}>Peça cotações de milhas para sua viagem</Text>

      <Text style={s.sec}>Novo pedido</Text>
      <TextInput style={s.i} placeholder="Origem (código)" value={origin} onChangeText={setOrigin} />
      <TextInput style={s.i} placeholder="Nome origem" value={originName} onChangeText={setOriginName} />
      <TextInput style={s.i} placeholder="Destino (código)" value={dest} onChangeText={setDest} />
      <TextInput style={s.i} placeholder="Nome destino" value={destName} onChangeText={setDestName} />
      <TextInput style={s.i} placeholder="Data ida (AAAA-MM-DD)" value={date} onChangeText={setDate} />
      <TextInput style={s.i} placeholder="Passageiros" value={passengers} onChangeText={setPassengers} keyboardType="number-pad" />
      <TouchableOpacity style={s.btn} onPress={createRequest} disabled={creating}>
        {creating ? <ActivityIndicator color="#fff" /> : <Text style={s.btnT}>Publicar pedido</Text>}
      </TouchableOpacity>

      {user ? (
        <>
          <Text style={s.sec}>Meus pedidos</Text>
          {myList.map((t) => (
            <TouchableOpacity key={t.id} style={s.card} onPress={() => navigation.getParent()?.navigate("TripDetail", { id: t.id })}>
              <Text style={s.route}>
                {t.origin_code} → {t.destination_code}
              </Text>
              <Text style={s.meta}>
                {t.status} · {t.bids_count} lances
              </Text>
            </TouchableOpacity>
          ))}
          {!myList.length && !loading ? <Text style={s.empty}>Nenhum pedido ainda</Text> : null}
        </>
      ) : (
        <TouchableOpacity style={s.btn2} onPress={() => navigation.getParent()?.navigate("Login")}>
          <Text style={s.btn2T}>Entrar para ver seus pedidos</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#f8fafc" },
  h1: { fontSize: 22, fontWeight: "800", paddingHorizontal: 16, paddingTop: 16, color: "#0f172a" },
  sub: { color: "#64748b", paddingHorizontal: 16, marginTop: 4, marginBottom: 16 },
  sec: { fontSize: 16, fontWeight: "700", paddingHorizontal: 16, marginTop: 16, marginBottom: 8, color: "#0f172a" },
  i: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    fontSize: 16,
    color: "#0f172a",
  },
  btn: { marginHorizontal: 16, backgroundColor: "#0ea5e9", padding: 16, borderRadius: 14, alignItems: "center", marginTop: 8 },
  btnT: { color: "#fff", fontWeight: "800", fontSize: 16 },
  btn2: { margin: 16, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: "#0ea5e9", alignItems: "center" },
  btn2T: { color: "#0ea5e9", fontWeight: "700" },
  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  route: { fontSize: 18, fontWeight: "800", color: "#0f172a" },
  meta: { color: "#64748b", marginTop: 4, fontSize: 14 },
  empty: { padding: 24, textAlign: "center", color: "#94a3b8" },
});
