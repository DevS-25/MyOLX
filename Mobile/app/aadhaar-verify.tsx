import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { userApi } from "../services/api";
import { useAuthStore } from "../store/authStore";

type Step = "enter_aadhaar" | "enter_otp";

export default function AadhaarVerifyScreen() {
  const router     = useRouter();
  const updateUser = useAuthStore((s) => s.updateUser);
  const user       = useAuthStore((s) => s.user);

  const [step, setStep]               = useState<Step>("enter_aadhaar");
  const [aadhaarNumber, setAadhaar]   = useState("");
  const [otp, setOtp]                 = useState("");
  const [maskedAadhaar, setMasked]    = useState("");
  const [loading, setLoading]         = useState(false);

  async function handleSendOtp() {
    if (aadhaarNumber.length !== 12 || !/^[2-9][0-9]{11}$/.test(aadhaarNumber)) {
      Alert.alert("Invalid Aadhaar", "Enter a valid 12-digit Aadhaar number.");
      return;
    }
    setLoading(true);
    try {
      const res = await userApi.sendAadhaarOtp(aadhaarNumber);
      setMasked(res.maskedAadhaar);
      setStep("enter_otp");
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? "Could not send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    if (otp.length !== 6) {
      Alert.alert("Invalid OTP", "Enter the 6-digit OTP.");
      return;
    }
    setLoading(true);
    try {
      await userApi.verifyAadhaarOtp(aadhaarNumber, otp);
      // Refresh user in store
      const freshUser = await userApi.me();
      updateUser(freshUser);
      Alert.alert(
        "Verified! 🎉",
        "Your Aadhaar is verified. You can now list items for sale.",
        [{ text: "Start Selling", onPress: () => router.back() }]
      );
    } catch (e: any) {
      Alert.alert("Verification Failed", e?.response?.data?.message ?? "Wrong OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-6"
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <TouchableOpacity onPress={() => router.back()} className="mb-6">
            <Ionicons name="arrow-back" size={24} color="#212529" />
          </TouchableOpacity>

          <View className="mb-8">
            <Text className="text-3xl font-bold text-text-primary">
              Verify your identity
            </Text>
            <Text className="text-text-secondary mt-2 leading-relaxed">
              To list items for sale, we need to verify your identity using your
              Aadhaar card. Your details are stored securely.
            </Text>
          </View>

          {/* Step indicator */}
          <View className="flex-row gap-2 mb-8">
            {(["enter_aadhaar", "enter_otp"] as Step[]).map((s, i) => (
              <View
                key={s}
                className={`flex-1 h-1.5 rounded-full ${
                  step === s || (i === 0 && step === "enter_otp")
                    ? "bg-primary"
                    : "bg-border"
                }`}
              />
            ))}
          </View>

          {/* ── Step 1: Aadhaar input ── */}
          {step === "enter_aadhaar" && (
            <View className="gap-4">
              <View className="bg-primary/5 rounded-2xl p-4 flex-row items-center gap-3">
                <Ionicons name="card-outline" size={24} color="#FF6B35" />
                <Text className="text-text-secondary text-sm flex-1">
                  We will send a one-time password to the mobile number linked with your Aadhaar.
                </Text>
              </View>

              <View>
                <Text className="text-text-primary font-medium mb-2">
                  Aadhaar Number
                </Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3.5 text-base text-text-primary"
                  placeholder="Enter 12-digit Aadhaar number"
                  keyboardType="numeric"
                  maxLength={12}
                  value={aadhaarNumber}
                  onChangeText={setAadhaar}
                  secureTextEntry
                />
                <Text className="text-text-muted text-xs mt-1">
                  Your Aadhaar number is not stored. Only a one-way hash is kept.
                </Text>
              </View>

              <TouchableOpacity
                className={`bg-primary rounded-xl py-4 items-center ${loading ? "opacity-70" : ""}`}
                onPress={handleSendOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Send OTP
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 2: OTP input ── */}
          {step === "enter_otp" && (
            <View className="gap-4">
              <View className="bg-primary/5 rounded-2xl p-4 flex-row items-center gap-3">
                <Ionicons name="phone-portrait-outline" size={24} color="#FF6B35" />
                <Text className="text-text-secondary text-sm flex-1">
                  OTP sent to mobile linked with {maskedAadhaar}. Valid for 5 minutes.
                </Text>
              </View>

              <View>
                <Text className="text-text-primary font-medium mb-2">
                  Enter OTP
                </Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3.5 text-base text-text-primary tracking-widest"
                  placeholder="6-digit OTP"
                  keyboardType="numeric"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
              </View>

              <TouchableOpacity
                className={`bg-primary rounded-xl py-4 items-center ${loading ? "opacity-70" : ""}`}
                onPress={handleVerifyOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Verify &amp; Unlock Selling
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setStep("enter_aadhaar");
                  setOtp("");
                }}
              >
                <Text className="text-center text-primary text-sm">
                  Change Aadhaar number
                </Text>
              </TouchableOpacity>

              {/* Demo mode hint */}
              <View className="bg-warning/10 rounded-xl p-3">
                <Text className="text-xs text-text-secondary text-center">
                  🛠 Demo mode: check the Spring Boot console log for the OTP.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
