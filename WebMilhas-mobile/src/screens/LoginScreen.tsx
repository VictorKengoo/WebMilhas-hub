import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { signInWithApple as appleSignIn, isAppleAvailable } from "../lib/appleAuth";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { apiFetch, apiJson, setStoredToken } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../navigation/types";
import { authDark } from "../theme/authDark";
import { AuthHeader } from "../components/AuthHeader";
import {
  GOOGLE_WEB,
  sendGoogleToBackend,
  facebookLogin,
  appleLogin,
} from "../lib/socialAuth";

type P = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: P) {
  const insets = useSafeAreaInsets();
  const { refreshMe } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [social, setSocial] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [, gResponse, gPrompt] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE_WEB,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB,
  });

  useEffect(() => {
    if (gResponse?.type === "success" && gResponse.params?.id_token) {
      (async () => {
        setSocial("google");
        const out = await sendGoogleToBackend(gResponse.params.id_token as string, "buyer");
        setSocial(null);
        if ("error" in out) {
          setMsg(out.error);
          return;
        }
        await refreshMe();
        navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
      })();
    }
  }, [gResponse]);

  async function signIn() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await apiFetch("/auth/signin", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await apiJson<{ message?: string; token?: string }>(res);
      if (!res.ok) {
        setMsg(data?.message || "E-mail ou senha incorretos");
        return;
      }
      if (data?.token) await setStoredToken(data.token);
      await refreshMe();
      navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
    } catch {
      setMsg("Rede / API inacessível");
    } finally {
      setLoading(false);
    }
  }

  async function onGoogle() {
    if (!GOOGLE_WEB) {
      Alert.alert("Google", "Defina EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID no .env (Console Google OAuth).");
      return;
    }
    await gPrompt();
  }

  async function onFacebook() {
    setSocial("facebook");
    const err = await facebookLogin("buyer");
    setSocial(null);
    if (err.error) {
      Alert.alert("Facebook", err.error);
      return;
    }
    await refreshMe();
    navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
  }

  async function onApple() {
    const ok = await isAppleAvailable();
    if (!ok && Platform.OS !== "ios") {
      Alert.alert("Apple", "Disponível no app iOS.");
      return;
    }
    setSocial("apple");
    const cred = await appleSignIn();
    if ("error" in cred) {
      setSocial(null);
      if (cred.error !== "Cancelado") Alert.alert("Apple", cred.error);
      return;
    }
    const err = await appleLogin(cred.identityToken, cred.fullName, "buyer");
    setSocial(null);
    if (err.error) {
      Alert.alert("Apple", err.error);
      return;
    }
    await refreshMe();
    navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
  }

  const scrollPad = { paddingBottom: Math.max(insets.bottom, 20) + 16 };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AuthHeader onBack={() => navigation.navigate("Welcome")} />
      <ScrollView
        contentContainerStyle={[styles.scroll, styles.scrollCentered, scrollPad]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.centerBlock}>
          <Text style={styles.h1}>Bem-vindo de volta</Text>
          <Text style={styles.sub}>Entre na sua conta para continuar</Text>

          <Pressable
            style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]}
            onPress={onGoogle}
            disabled={!!social}
          >
            {social === "google" ? (
              <ActivityIndicator color={authDark.text} />
            ) : (
              <>
                <Ionicons name="logo-google" size={22} color="#fff" />
                <Text style={styles.socialTxt}>Continuar com Google</Text>
              </>
            )}
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]}
            onPress={onFacebook}
            disabled={!!social}
          >
            {social === "facebook" ? (
              <ActivityIndicator color={authDark.text} />
            ) : (
              <>
                <Ionicons name="logo-facebook" size={22} color="#fff" />
                <Text style={styles.socialTxt}>Continuar com Facebook</Text>
              </>
            )}
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]}
            onPress={onApple}
            disabled={!!social}
          >
            {social === "apple" ? (
              <ActivityIndicator color={authDark.text} />
            ) : (
              <>
                <Ionicons name="logo-apple" size={22} color="#fff" />
                <Text style={styles.socialTxt}>Continuar com Apple</Text>
              </>
            )}
          </Pressable>

          <View style={styles.sepRow}>
            <View style={styles.sepLine} />
            <Text style={styles.sepTxt}>ou entre com e-mail</Text>
            <View style={styles.sepLine} />
          </View>

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor={authDark.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <View style={styles.pwdRow}>
            <Text style={[styles.label, { marginBottom: 0 }]}>Senha</Text>
            <Pressable>
              <Text style={styles.forgot}>Esqueceu a senha?</Text>
            </Pressable>
          </View>
          <View style={styles.pwdWrap}>
            <TextInput
              style={[styles.input, styles.pwdInput]}
              placeholder="••••••••"
              placeholderTextColor={authDark.textMuted}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable style={styles.eye} onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={authDark.textMuted}
              />
            </Pressable>
          </View>

          {msg ? <Text style={styles.err}>{msg}</Text> : null}

          <Pressable
            style={[styles.primaryBtn, loading && styles.disabled]}
            onPress={signIn}
            disabled={loading || !email || !password}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryTxt}>Entrar</Text>
            )}
          </Pressable>

          <Text style={styles.footer}>
            Não tem uma conta?{" "}
            <Text style={styles.link} onPress={() => navigation.navigate("Signup")}>
              Cadastre-se
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: authDark.bg },
  scroll: { paddingHorizontal: 24 },
  scrollCentered: {
    flexGrow: 1,
    justifyContent: "center",
    minHeight: "100%",
    paddingTop: 12,
  },
  centerBlock: { width: "100%", maxWidth: 440, alignSelf: "center" },
  h1: {
    fontSize: 22,
    fontWeight: "800",
    color: authDark.text,
    marginBottom: 8,
    marginTop: 0,
    textAlign: "center",
  },
  sub: {
    fontSize: 15,
    color: authDark.textMuted,
    marginBottom: 22,
    textAlign: "center",
    lineHeight: 22,
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: authDark.border,
    backgroundColor: authDark.surface,
    marginBottom: 12,
  },
  socialTxt: { color: authDark.text, fontSize: 16, fontWeight: "600" },
  pressed: { opacity: 0.88 },
  sepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
    gap: 12,
  },
  sepLine: { flex: 1, height: 1, backgroundColor: authDark.border },
  sepTxt: { color: authDark.textMuted, fontSize: 13 },
  label: {
    color: authDark.textMuted,
    fontSize: 14,
    marginBottom: 8,
    marginTop: 4,
  },
  input: {
    backgroundColor: authDark.surface,
    borderWidth: 1,
    borderColor: authDark.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: authDark.text,
    marginBottom: 14,
  },
  pwdRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 4,
  },
  forgot: { color: authDark.primary, fontSize: 14, fontWeight: "600" },
  pwdWrap: { position: "relative", marginBottom: 8 },
  pwdInput: { paddingRight: 48, marginBottom: 0 },
  eye: { position: "absolute", right: 14, top: 14 },
  err: { color: authDark.danger, marginBottom: 12, textAlign: "center" },
  primaryBtn: {
    backgroundColor: authDark.primaryDark,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  primaryTxt: { color: "#fff", fontSize: 17, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  footer: {
    textAlign: "center",
    marginTop: 28,
    color: authDark.text,
    fontSize: 15,
  },
  link: { color: authDark.primary, fontWeight: "700" },
});
