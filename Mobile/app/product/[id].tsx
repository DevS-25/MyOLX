import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { productApi } from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import { Product } from "../../types";

const { width } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const { id }   = useLocalSearchParams<{ id: string }>();
  const router   = useRouter();
  const user     = useAuthStore((s) => s.user);

  const [product, setProduct]     = useState<Product | null>(null);
  const [loading, setLoading]     = useState(true);
  const [ordering, setOrdering]   = useState(false);
  const [imgIndex, setImgIndex]   = useState(0);

  useEffect(() => {
    productApi.get(Number(id))
      .then(setProduct)
      .catch(() => Alert.alert("Error", "Could not load product"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleBuy() {
    if (!user) { router.push("/login"); return; }

    Alert.alert(
      "Send Request",
      `Send a purchase request to the seller for ₹${product!.price.toLocaleString("en-IN")}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send Request",
          onPress: async () => {
            setOrdering(true);
            try {
              await productApi.placeOrder(product!.id);
              Alert.alert(
                "Request Sent! 🎉",
                "The seller has been notified. Check Activity tab for updates.",
                [{ text: "OK", onPress: () => router.push("/(tabs)/orders") }]
              );
            } catch (e: any) {
              Alert.alert("Error", e?.response?.data?.message ?? "Could not place order");
            } finally {
              setOrdering(false);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator color="#FF6B35" size="large" />
      </View>
    );
  }

  if (!product) return null;

  const isOwner = user?.id === product.seller.id;

  return (
    <View className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image carousel */}
        {product.images.length > 0 ? (
          <View>
            <FlatList
              data={product.images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => i.toString()}
              onMomentumScrollEnd={(e) =>
                setImgIndex(Math.round(e.nativeEvent.contentOffset.x / width))
              }
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={{ width, height: width * 0.8 }}
                  resizeMode="cover"
                />
              )}
            />
            {/* Dots */}
            {product.images.length > 1 && (
              <View className="flex-row justify-center gap-1.5 mt-2">
                {product.images.map((_, i) => (
                  <View
                    key={i}
                    className={`rounded-full ${
                      i === imgIndex
                        ? "w-4 h-2 bg-primary"
                        : "w-2 h-2 bg-border"
                    }`}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View
            style={{ width, height: width * 0.6 }}
            className="bg-background items-center justify-center"
          >
            <Ionicons name="image-outline" size={64} color="#ADB5BD" />
          </View>
        )}

        {/* Details */}
        <View className="p-5">
          {/* Title + price */}
          <View className="flex-row items-start justify-between gap-3 mb-2">
            <Text className="text-text-primary text-xl font-bold flex-1">
              {product.title}
            </Text>
            {product.sold && (
              <View className="bg-danger/10 px-3 py-1 rounded-full">
                <Text className="text-danger text-xs font-bold">SOLD</Text>
              </View>
            )}
          </View>

          <Text className="text-primary text-3xl font-bold mb-3">
            ₹{product.price.toLocaleString("en-IN")}
          </Text>

          {/* Meta */}
          <View className="flex-row flex-wrap gap-3 mb-5">
            <View className="flex-row items-center gap-1">
              <Ionicons name="pricetag-outline" size={14} color="#6C757D" />
              <Text className="text-text-secondary text-sm">{product.category}</Text>
            </View>
            {product.location && (
              <View className="flex-row items-center gap-1">
                <Ionicons name="location-outline" size={14} color="#6C757D" />
                <Text className="text-text-secondary text-sm">{product.location}</Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Ionicons name="time-outline" size={14} color="#6C757D" />
              <Text className="text-text-secondary text-sm">
                {new Date(product.createdAt).toLocaleDateString("en-IN")}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View className="h-px bg-border mb-4" />

          {/* Description */}
          <Text className="text-text-primary font-semibold mb-2">Description</Text>
          <Text className="text-text-secondary leading-relaxed">{product.description}</Text>

          {/* Divider */}
          <View className="h-px bg-border my-4" />

          {/* Seller card */}
          <Text className="text-text-primary font-semibold mb-3">Seller</Text>
          <View className="flex-row items-center gap-3 bg-background rounded-xl p-3">
            {product.seller.picture ? (
              <Image
                source={{ uri: product.seller.picture }}
                className="w-12 h-12 rounded-full"
              />
            ) : (
              <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center">
                <Ionicons name="person" size={22} color="#FF6B35" />
              </View>
            )}
            <View>
              <Text className="text-text-primary font-semibold">
                {product.seller.name}
              </Text>
              <View className="flex-row items-center gap-1 mt-0.5">
                <Ionicons name="shield-checkmark" size={12} color="#28A745" />
                <Text className="text-success text-xs">Verified Seller</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky bottom action */}
      {!isOwner && !product.sold && (
        <SafeAreaView edges={["bottom"]} className="bg-white border-t border-border px-5 pb-2 pt-3">
          <TouchableOpacity
            className={`bg-primary rounded-xl py-4 items-center ${ordering ? "opacity-70" : ""}`}
            onPress={handleBuy}
            disabled={ordering}
          >
            {ordering ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-base">
                Send Purchase Request
              </Text>
            )}
          </TouchableOpacity>
        </SafeAreaView>
      )}

      {isOwner && (
        <SafeAreaView edges={["bottom"]} className="bg-white border-t border-border px-5 pb-2 pt-3">
          <View className="bg-background rounded-xl py-4 items-center">
            <Text className="text-text-muted text-sm">This is your listing</Text>
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}
