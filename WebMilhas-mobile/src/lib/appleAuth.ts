import { Platform, Alert } from "react-native";

/** Sem import estático de expo-apple-authentication — evita “Unable to resolve” no Metro. */
export async function isAppleAvailable(): Promise<boolean> {
  return Platform.OS === "ios";
}

export async function signInWithApple(): Promise<
  { identityToken: string; fullName: string | null } | { error: string }
> {
  if (Platform.OS !== "ios") return { error: "Apple só no iOS" };
  Alert.alert(
    "Apple Sign-In",
    "Para ativar: na pasta WebMilhas-mobile execute:\n\nnpx expo install expo-apple-authentication\nnpm install\nnpx expo start -c\n\nRebuild iOS (prebuild/EAS) com Sign In with Apple."
  );
  return { error: "Configure o pacote Apple no projeto" };
}
