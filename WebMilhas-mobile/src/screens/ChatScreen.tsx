import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson } from "../lib/api";
import type { RootStackParamList } from "../navigation/types";

type Msg = { id: string; content: string; created_at: string; sender_id: string };

type P = NativeStackScreenProps<RootStackParamList, "Chat">;

export function ChatScreen({ route }: P) {
  const { id } = route.params;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch(`/conversations/${id}/messages`);
    const arr = await apiJson<Msg[]>(res);
    setMsgs(Array.isArray(arr) ? arr.reverse() : []);
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  async function send() {
    if (!text.trim()) return;
    await apiFetch("/conversations/messages", {
      method: "POST",
      body: JSON.stringify({ conversationId: id, content: text.trim() }),
    });
    setText("");
    load();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={msgs}
        keyExtractor={(m) => m.id}
        inverted
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <View style={[s.bubble, { alignSelf: "flex-start", backgroundColor: "#e2e8f0" }]}>
            <Text>{item.content}</Text>
          </View>
        )}
      />
      <View style={s.row}>
        <TextInput style={s.input} value={text} onChangeText={setText} placeholder="Mensagem" />
        <TouchableOpacity style={s.send} onPress={send}>
          <Text style={s.sendT}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  bubble: { padding: 12, borderRadius: 14, marginBottom: 8, maxWidth: "85%" },
  row: { flexDirection: "row", padding: 8, borderTopWidth: 1, borderColor: "#e2e8f0", alignItems: "center" },
  input: { flex: 1, borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginRight: 8 },
  send: { backgroundColor: "#0ea5e9", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  sendT: { color: "#fff", fontWeight: "700" },
});
