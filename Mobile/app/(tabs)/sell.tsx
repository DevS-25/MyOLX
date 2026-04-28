import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { productApi } from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import { CATEGORIES } from "../../types";

const SELL_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

export default function SellScreen() {
  const router = useRouter();
  const user   = useAuthStore((s) => s.user);

  const [title, setTitle]       = useState("");
  const [desc, setDesc]         = useState("");
  const [price, setPrice]       = useState("");
  const [category, setCategory] = useState(SELL_CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [images, setImages]     = useState<string[]>([]);
  const [loading, setLoading]   = useState(false);

  // ── If not seller-verified, show a gate ──────────────────────────────────
  if (!user?.sellerVerified) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8 gap-6">
        <View className="w-20 h-20 bg-primary/10 rounded-full items-center justify-center">
          <Ionicons name="shield-checkmark-outline" size={40} color="#FF6B35" />
        </View>
        <Text className="text-2xl font-bold text-text-primary text-center">
          Verify to Sell
        </Text>
        <Text className="text-text-secondary text-center leading-relaxed">
          To protect buyers, all sellers must complete a one-time Aadhaar
          identity verification before listing items.
        </Text>
        <TouchableOpacity
          className="bg-primary rounded-xl px-8 py-4 w-full items-center"
          onPress={() => router.push("/aadhaar-verify")}
        >
          <Text className="text-white font-bold text-base">
            Verify with Aadhaar
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ── Image picker ─────────────────────────────────────────────────────────
  async function pickImage() {
    if (images.length >= 5) {
      Alert.alert("Limit reached", "You can add up to 5 images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      // In a real app you'd upload to cloud storage and get a URL back
      // Here we use the local URI for demo purposes
      setImages((prev) => [...prev, result.assets[0].uri]);
    }
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!title.trim())          return Alert.alert("Required", "Enter a title");
    if (!desc.trim())           return Alert.alert("Required", "Enter a description");
    if (!price || isNaN(+price)) return Alert.alert("Required", "Enter a valid price");
    if (+price < 1)             return Alert.alert("Invalid", "Price must be at least ₹1");

    setLoading(true);
    try {
      await productApi.create({
        title:    title.trim(),
        description: desc.trim(),
        price:    parseFloat(price),
        category,
        images,
        location: location.trim(),
      });
      Alert.alert("Listed! 🎉", "Your item is now live.", [
        { text: "View Listings", onPress: () => router.replace("/(tabs)/home") },
      ]);
      // reset form
      setTitle(""); setDesc(""); setPrice(""); setLocation(""); setImages([]);
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? "Could not create listing");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-5 pb-10"
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-2xl font-bold text-text-primary mb-6">
            New Listing
          </Text>

          {/* Images */}
          <View className="mb-5">
            <Text className="font-medium text-text-primary mb-2">
              Photos ({images.length}/5)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-3">
              {images.map((uri, i) => (
                <View key={i} className="mr-2">
                  <Image
                    source={{ uri }}
                    className="w-24 h-24 rounded-xl"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    className="absolute top-1 right-1 bg-black/60 rounded-full w-5 h-5 items-center justify-center"
                    onPress={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  >
                    <Ionicons name="close" size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 5 && (
                <TouchableOpacity
                  className="w-24 h-24 rounded-xl bg-background border-2 border-dashed border-border items-center justify-center"
                  onPress={pickImage}
                >
                  <Ionicons name="camera-outline" size={28} color="#ADB5BD" />
                  <Text className="text-text-muted text-xs mt-1">Add photo</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Title */}
          <View className="mb-4">
            <Text className="font-medium text-text-primary mb-1">Title *</Text>
            <TextInput
              className="bg-background border border-border rounded-xl px-4 py-3 text-text-primary"
              placeholder="What are you selling?"
              value={title}
              onChangeText={setTitle}
              maxLength={120}
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="font-medium text-text-primary mb-1">Description *</Text>
            <TextInput
              className="bg-background border border-border rounded-xl px-4 py-3 text-text-primary"
              placeholder="Describe condition, features, reason for selling…"
              value={desc}
              onChangeText={setDesc}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={2000}
            />
          </View>

          {/* Price */}
          <View className="mb-4">
            <Text className="font-medium text-text-primary mb-1">Price (₹) *</Text>
            <TextInput
              className="bg-background border border-border rounded-xl px-4 py-3 text-text-primary"
              placeholder="0"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>

          {/* Category */}
          <View className="mb-4">
            <Text className="font-medium text-text-primary mb-2">Category *</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="gap-2"
            >
              {SELL_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  className={`px-4 py-2 rounded-full border mr-2 ${
                    category === cat
                      ? "bg-primary border-primary"
                      : "bg-white border-border"
                  }`}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    className={`text-sm font-medium ${
                      category === cat ? "text-white" : "text-text-secondary"
                    }`}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Location */}
          <View className="mb-6">
            <Text className="font-medium text-text-primary mb-1">Location</Text>
            <TextInput
              className="bg-background border border-border rounded-xl px-4 py-3 text-text-primary"
              placeholder="City, area…"
              value={location}
              onChangeText={setLocation}
              maxLength={100}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            className={`bg-primary rounded-xl py-4 items-center ${loading ? "opacity-70" : ""}`}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-base">Post Listing</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
