import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Product } from "../types";

interface Props {
  product: Product;
}

export function ProductCard({ product }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl overflow-hidden mb-3 shadow-sm border border-border"
      activeOpacity={0.8}
      onPress={() => router.push(`/product/${product.id}`)}
    >
      {/* Image */}
      <View className="w-full h-44 bg-background">
        {product.images.length > 0 ? (
          <Image
            source={{ uri: product.images[0] }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-full items-center justify-center">
            <Ionicons name="image-outline" size={40} color="#ADB5BD" />
          </View>
        )}
        {product.sold && (
          <View className="absolute inset-0 bg-black/50 items-center justify-center">
            <Text className="text-white font-bold text-lg">SOLD</Text>
          </View>
        )}
      </View>

      {/* Details */}
      <View className="p-3">
        <Text className="text-text-primary font-semibold text-base" numberOfLines={1}>
          {product.title}
        </Text>

        <Text className="text-primary font-bold text-lg mt-0.5">
          ₹{product.price.toLocaleString("en-IN")}
        </Text>

        <View className="flex-row items-center justify-between mt-1">
          <View className="flex-row items-center gap-1">
            <Ionicons name="location-outline" size={12} color="#6C757D" />
            <Text className="text-text-secondary text-xs" numberOfLines={1}>
              {product.location || "—"}
            </Text>
          </View>

          <View className="bg-primary/10 rounded-full px-2 py-0.5">
            <Text className="text-primary text-xs font-medium">
              {product.category}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
