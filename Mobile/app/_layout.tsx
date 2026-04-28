import "../global.css";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";

export default function RootLayout() {
  const { token, isLoading, loadFromStorage } = useAuthStore();
  const segments = useSegments();
  const router   = useRouter();

  // Restore session from SecureStore on launch
  useEffect(() => {
    loadFromStorage();
  }, []);

  // Redirect logic once loading is done
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(tabs)";

    if (!token && inAuthGroup) {
      router.replace("/login");
    } else if (token && !inAuthGroup && segments[0] !== "product") {
      router.replace("/(tabs)/home");
    }
  }, [token, isLoading, segments]);

  if (isLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="aadhaar-verify" options={{ presentation: "modal" }} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="product/[id]"
        options={{
          headerShown: true,
          headerTitle: "",
          headerBackTitle: "Back",
          headerTintColor: "#FF6B35",
          headerStyle: { backgroundColor: "#fff" },
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}
