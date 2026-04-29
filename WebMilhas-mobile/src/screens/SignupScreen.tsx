import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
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

type P = NativeStackScreenProps<RootStackParamList, "Signup">;
/** 1 = só perfil | 2 = redes ou e-mail | 3 = PF/PJ | 4 = formulário e-mail */
type Step = "role" | "method" | "document" | "form";

export function SignupScreen({ navigation }: P) {
  const { refreshMe } = useAuth();
  const [step, setStep] = useState<Step>("role");
  const [accountRole, setAccountRole] = useState<"buyer" | "seller" | null>(null);
  const [documentType, setDocumentType] = useState<"PF" | "PJ" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [social, setSocial] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [, gResponse, gPrompt] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE_WEB,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB,
  });

  useEffect(() => {
    if (gResponse?.type === "success" && gResponse.params?.id_token && accountRole) {
      (async () => {
        setSocial("google");
        const out = await sendGoogleToBackend(
          gResponse.params.id_token as string,
          accountRole
        );
        setSocial(null);
        if ("error" in out) {
          Alert.alert("Google", out.error);
          return;
        }
        await refreshMe();
        navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
      })();
    }
  }, [gResponse, accountRole]);

  async function signup() {
    if (password !== confirmPassword) {
      setMsg("Senhas não coincidem");
      return;
    }
    if (!acceptTerms) {
      setMsg("Aceite os termos");
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await apiFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          userType: documentType || "PF",
          preferredMode: accountRole || "buyer",
          termsAccepted: true,
        }),
      });
      const data = await apiJson<{ message?: string; token?: string }>(res);
      if (!res.ok) {
        setMsg(data?.message || "Cadastro inválido");
        return;
      }
      if (data?.token) await setStoredToken(data.token);
      await refreshMe();
      navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
    } catch {
      setMsg("Rede / API");
    } finally {
      setLoading(false);
    }
  }

  function onBack() {
    if (step === "form") setStep("document");
    else if (step === "document") setStep("method");
    else if (step === "method") {
      setStep("role");
    } else navigation.navigate("Login");
  }

  const insets = useSafeAreaInsets();
  const roleLabel = accountRole === "seller" ? "Vendedor" : "Comprador";
  const scrollCentered = [
    styles.scrollCenteredBase,
    { paddingBottom: Math.max(insets.bottom, 20) + 16, paddingTop: Math.max(insets.top * 0.15, 12) },
  ];

  const socialBtns = (
    <>
      <Pressable
        style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]}
        onPress={async () => {
          if (!GOOGLE_WEB) {
            Alert.alert("Google", "Configure EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID");
            return;
          }
          await gPrompt();
        }}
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
        onPress={async () => {
          if (!accountRole) return;
          setSocial("facebook");
          const err = await facebookLogin(accountRole);
          setSocial(null);
          if (err.error) {
            Alert.alert("Facebook", err.error);
            return;
          }
          await refreshMe();
          navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
        }}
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
        onPress={async () => {
          if (!accountRole) return;
          const ok = await isAppleAvailable();
          if (!ok && Platform.OS !== "ios") {
            Alert.alert("Apple", "Disponível no iOS.");
            return;
          }
          setSocial("apple");
          const cred = await appleSignIn();
          if ("error" in cred) {
            setSocial(null);
            return;
          }
          const err = await appleLogin(cred.identityToken, cred.fullName, accountRole);
          setSocial(null);
          if (err.error) {
            Alert.alert("Apple", err.error);
            return;
          }
          await refreshMe();
          navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
        }}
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
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AuthHeader onBack={onBack} />
      <View style={styles.flex1}>
        {/* PASSO 1: bloco centralizado (equilíbrio vertical; evita tudo colado no topo) */}
        {step === "role" && (
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={scrollCentered}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.centerBlock}>
              <Text style={styles.h2Center}>Como você quer usar a WebMilhas?</Text>
              <Text style={styles.subCenter}>Escolha seu perfil principal</Text>
              <Pressable
                style={[styles.card, accountRole === "buyer" && styles.cardOn]}
                onPress={() => setAccountRole("buyer")}
              >
                <View style={[styles.iconBox, accountRole === "buyer" && styles.iconBoxOn]}>
                  <Ionicons
                    name="bag-handle-outline"
                    size={26}
                    color={accountRole === "buyer" ? "#fff" : authDark.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Comprador</Text>
                  <Text style={styles.cardDesc}>
                    Quero comprar milhas ou passagens com desconto
                  </Text>
                </View>
              </Pressable>
              <Pressable
                style={[styles.card, accountRole === "seller" && styles.cardOn]}
                onPress={() => setAccountRole("seller")}
              >
                <View style={[styles.iconBox, accountRole === "seller" && styles.iconBoxOn]}>
                  <Ionicons
                    name="storefront-outline"
                    size={26}
                    color={accountRole === "seller" ? "#fff" : authDark.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Vendedor</Text>
                  <Text style={styles.cardDesc}>
                    Quero vender minhas milhas ou emitir passagens
                  </Text>
                </View>
              </Pressable>
              <Text style={styles.hintCenter}>Você poderá usar ambas depois</Text>
              <Pressable
                style={[styles.primaryBtn, !accountRole && styles.disabled]}
                disabled={!accountRole}
                onPress={() => setStep("method")}
              >
                <Text style={styles.primaryTxt}>Continuar</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}

        {/* PASSO 2: plataformas OU e-mail (scroll; CTAs já na área natural inferior) */}
        {step === "method" && (
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={scrollCentered}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.centerBlock}>
              <View style={styles.badgeRole}>
                <Text style={styles.badgeRoleTxt}>Perfil: {roleLabel}</Text>
              </View>
              <Text style={styles.h2Center}>Criar conta</Text>
              <Text style={styles.subCenter}>
                Use uma conta social ou cadastre-se com e-mail e senha
              </Text>
              {socialBtns}
              <View style={styles.sepRow}>
                <View style={styles.sepLine} />
                <Text style={styles.sepInline}>ou</Text>
                <View style={styles.sepLine} />
              </View>
              <Pressable
                style={({ pressed }) => [styles.emailChoice, pressed && styles.pressed]}
                onPress={() => setStep("document")}
              >
                <Ionicons name="mail-outline" size={24} color={authDark.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.emailChoiceTitle}>Cadastrar com e-mail</Text>
                  <Text style={styles.emailChoiceSub}>Nome, e-mail e senha</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={authDark.textMuted} />
              </Pressable>
            </View>
          </ScrollView>
        )}

        {step === "document" && (
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={scrollCentered}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.centerBlock}>
              <Text style={styles.h2Center}>Tipo de cadastro</Text>
              <Text style={styles.subCenter}>Como você quer se cadastrar?</Text>
              <Pressable
                style={[styles.card, documentType === "PF" && styles.cardOn]}
                onPress={() => setDocumentType("PF")}
              >
                <View style={[styles.iconBox, documentType === "PF" && styles.iconBoxOn]}>
                  <Ionicons
                    name="person-outline"
                    size={26}
                    color={documentType === "PF" ? "#fff" : authDark.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Pessoa Física (CPF)</Text>
                  <Text style={styles.cardDesc}>Para uso pessoal, com CPF</Text>
                </View>
              </Pressable>
              <Pressable
                style={[styles.card, documentType === "PJ" && styles.cardOn]}
                onPress={() => setDocumentType("PJ")}
              >
                <View style={[styles.iconBox, documentType === "PJ" && styles.iconBoxOn]}>
                  <Ionicons
                    name="business-outline"
                    size={26}
                    color={documentType === "PJ" ? "#fff" : authDark.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Pessoa Jurídica (CNPJ)</Text>
                  <Text style={styles.cardDesc}>Para empresas ou MEI, com CNPJ</Text>
                </View>
              </Pressable>
              <Pressable
                style={[styles.primaryBtn, !documentType && styles.disabled]}
                disabled={!documentType}
                onPress={() => setStep("form")}
              >
                <Text style={styles.primaryTxt}>Continuar</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}

        {step === "form" && (
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={[
              styles.scroll,
              { paddingBottom: Math.max(insets.bottom, 20) + 24 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.h2}>Criar conta</Text>
            <Text style={styles.sub}>
              {documentType === "PJ" ? "Razão social" : "Nome completo"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={documentType === "PJ" ? "Empresa LTDA" : "João Silva"}
              placeholderTextColor={authDark.textMuted}
              value={fullName}
              onChangeText={setFullName}
            />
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
            <Text style={styles.label}>Senha</Text>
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
            <Text style={styles.label}>Confirmar senha</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={authDark.textMuted}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <Pressable style={styles.termsRow} onPress={() => setAcceptTerms(!acceptTerms)}>
              <Ionicons
                name={acceptTerms ? "checkbox" : "square-outline"}
                size={22}
                color={acceptTerms ? authDark.primary : authDark.textMuted}
              />
              <Text style={styles.termsTxt}>
                Aceito os Termos de Uso e Política de Privacidade
              </Text>
            </Pressable>
            {msg ? <Text style={styles.err}>{msg}</Text> : null}
            <Pressable
              style={[styles.primaryBtn, loading && styles.disabled]}
              onPress={signup}
              disabled={
                loading || !email || password.length < 6 || !fullName || !acceptTerms
              }
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryTxt}>Cadastrar</Text>
              )}
            </Pressable>
            <Text style={styles.footer}>
              Já tem conta?{" "}
              <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
                Entrar
              </Text>
            </Text>
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: authDark.bg },
  flex1: { flex: 1 },
  /** Conteúdo curto: ocupa altura e centraliza no eixo vertical (menos “colado no topo”). */
  scrollCenteredBase: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    minHeight: "100%",
  },
  centerBlock: { width: "100%", maxWidth: 440, alignSelf: "center" },
  h2Center: {
    fontSize: 19,
    fontWeight: "700",
    color: authDark.text,
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 26,
    paddingHorizontal: 8,
  },
  subCenter: {
    fontSize: 14,
    color: authDark.textMuted,
    textAlign: "center",
    marginBottom: 22,
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  hintCenter: {
    fontSize: 12,
    color: authDark.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 14,
  },
  scroll: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 8 },
  h2: {
    fontSize: 18,
    fontWeight: "700",
    color: authDark.text,
    textAlign: "center",
    marginBottom: 6,
    marginTop: 8,
  },
  sub: {
    fontSize: 14,
    color: authDark.textMuted,
    textAlign: "center",
    marginBottom: 20,
  },
  badgeRole: {
    alignSelf: "center",
    backgroundColor: "rgba(14, 165, 233, 0.15)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeRoleTxt: { color: authDark.primary, fontWeight: "700", fontSize: 13 },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: authDark.border,
    backgroundColor: authDark.surface,
    marginBottom: 10,
  },
  cardOn: { borderColor: authDark.primaryDark, backgroundColor: "rgba(14, 165, 233, 0.08)" },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: authDark.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxOn: { backgroundColor: authDark.primaryDark },
  cardTitle: { fontSize: 16, fontWeight: "700", color: authDark.text, marginBottom: 4 },
  cardDesc: { fontSize: 14, color: authDark.textMuted, lineHeight: 20 },
  hint: {
    fontSize: 12,
    color: authDark.textMuted,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  sepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
    gap: 12,
  },
  sepLine: { flex: 1, height: 1, backgroundColor: authDark.border },
  sepInline: { color: authDark.textMuted, fontSize: 13 },
  emailChoice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: authDark.primary,
    backgroundColor: "rgba(14, 165, 233, 0.06)",
  },
  emailChoiceTitle: { fontSize: 17, fontWeight: "700", color: authDark.text },
  emailChoiceSub: { fontSize: 13, color: authDark.textMuted, marginTop: 2 },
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
  primaryBtn: {
    backgroundColor: authDark.primaryDark,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  primaryTxt: { color: "#fff", fontSize: 17, fontWeight: "800" },
  disabled: { opacity: 0.45 },
  label: { color: authDark.textMuted, fontSize: 14, marginBottom: 8 },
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
  pwdWrap: { position: "relative" },
  pwdInput: { paddingRight: 48 },
  eye: { position: "absolute", right: 14, top: 14 },
  termsRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 12 },
  termsTxt: { flex: 1, color: authDark.textMuted, fontSize: 14, lineHeight: 20 },
  err: { color: authDark.danger, marginBottom: 8 },
  footer: { textAlign: "center", marginTop: 20, color: authDark.text },
  link: { color: authDark.primary, fontWeight: "700" },
});
