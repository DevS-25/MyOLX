import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StatusBar,
  Text,
  View,
} from "react-native";
import { authApi } from "../services/api";
import { useAuthStore } from "../store/authStore";

// ── Configure once ──────────────────────────────────────────────────────────
GoogleSignin.configure({
  // Replace with your actual Web Client ID from Google Cloud Console
  webClientId: "958756735097-ttvrces12lvp5qhaen6l23tdt0nvdsgv.apps.googleusercontent.com",
  offlineAccess: false,
});

export default function LoginScreen() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();

      const idToken = result.data?.idToken;
      if (!idToken) throw new Error("No ID token returned from Google");

      const { token, user } = await authApi.loginWithGoogle(idToken);
      await setAuth(token, user);
      router.replace("/(tabs)/home");
    } catch (err: any) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled — no-op
      } else if (err.code === statusCodes.IN_PROGRESS) {
        // already in progress — no-op
      } else {
        Alert.alert("Sign-in failed", err.message ?? "An error occurred");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1 bg-primary items-center justify-between px-8 pb-16">
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />

      {/* Hero */}
      <View className="flex-1 items-center justify-center gap-4">
        <View className="w-28 h-28 bg-white/20 rounded-3xl items-center justify-center">
          <Text className="text-6xl">🛍️</Text>
        </View>

        <Text className="text-white text-4xl font-bold tracking-tight">
          B&amp;S
        </Text>
        <Text className="text-white/80 text-base text-center max-w-xs">
          Buy and sell used items near you — fast, safe, and easy.
        </Text>
      </View>

      {/* Sign-in section */}
      <View className="w-full gap-4 items-center">
        {loading ? (
          <ActivityIndicator size="large" color="#ffffff" />
        ) : (
          <>
            <GoogleSigninButton
              size={GoogleSigninButton.Size.Wide}
              color={GoogleSigninButton.Color.Light}
              onPress={handleGoogleSignIn}
            />
            <Text className="text-white/60 text-xs text-center">
              By continuing you agree to our Terms of Service and Privacy Policy
            </Text>
          </>
        )}
      </View>
    </View>
  );
}
