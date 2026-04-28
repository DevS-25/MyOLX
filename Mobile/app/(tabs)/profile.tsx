import { Ionicons } from "@expo/vector-icons";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { productApi } from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import { Product } from "../../types";

export default function ProfileScreen() {
  const router     = useRouter();
  const { user, logout } = useAuthStore();
  const [listings, setListings]     = useState<Product[]>([]);
  const [loading, setLoading]       = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function loadListings(refresh = false) {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await productApi.list({ page: 0, size: 50 });
      // filter by current user
      setListings(data.content.filter((p) => p.seller.id === user?.id));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadListings(); }, []);

  async function handleLogout() {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try { await GoogleSignin.signOut(); } catch {}
          await logout();
          router.replace("/login");
        },
      },
    ]);
  }

  async function handleDeleteListing(productId: number) {
    Alert.alert("Delete listing", "This will permanently remove the listing.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await productApi.delete(productId);
            setListings((prev) => prev.filter((p) => p.id !== productId));
          } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.message ?? "Could not delete");
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <FlatList
        data={listings}
        keyExtractor={(p) => p.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
            tintColor="#FF6B35"
          />
        }
        ListHeaderComponent={
          <View>
            {/* Profile card */}
            <View className="bg-white mx-4 mt-4 rounded-2xl p-5 items-center border border-border">
              {user?.picture ? (
                <Image
                  source={{ uri: user.picture }}
                  className="w-20 h-20 rounded-full mb-3"
                />
              ) : (
                <View className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center mb-3">
                  <Ionicons name="person" size={36} color="#FF6B35" />
                </View>
              )}
              <Text className="text-xl font-bold text-text-primary">{user?.name}</Text>
              <Text className="text-text-secondary text-sm mt-0.5">{user?.email}</Text>

              {/* Seller badge */}
              <View
                className={`flex-row items-center gap-1 mt-3 px-3 py-1.5 rounded-full ${
                  user?.sellerVerified
                    ? "bg-success/10"
                    : "bg-warning/10"
                }`}
              >
                <Ionicons
                  name={user?.sellerVerified ? "shield-checkmark" : "shield-outline"}
                  size={14}
                  color={user?.sellerVerified ? "#28A745" : "#FFC107"}
                />
                <Text
                  className={`text-xs font-medium ${
                    user?.sellerVerified ? "text-success" : "text-yellow-700"
                  }`}
                >
                  {user?.sellerVerified ? "Verified Seller" : "Buyer (not verified to sell)"}
                </Text>
              </View>

              {!user?.sellerVerified && (
                <TouchableOpacity
                  className="mt-3 bg-primary rounded-xl px-6 py-2.5"
                  onPress={() => router.push("/aadhaar-verify")}
                >
                  <Text className="text-white text-sm font-semibold">
                    Verify to Start Selling
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Quick stats */}
            <View className="flex-row gap-3 mx-4 mt-3">
              <View className="flex-1 bg-white rounded-xl p-4 items-center border border-border">
                <Text className="text-2xl font-bold text-primary">{listings.length}</Text>
                <Text className="text-text-muted text-xs mt-0.5">Listings</Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 items-center border border-border">
                <Text className="text-2xl font-bold text-primary">
                  {listings.filter((p) => p.sold).length}
                </Text>
                <Text className="text-text-muted text-xs mt-0.5">Sold</Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 items-center border border-border">
                <Text className="text-2xl font-bold text-primary">
                  {listings.filter((p) => !p.sold).length}
                </Text>
                <Text className="text-text-muted text-xs mt-0.5">Active</Text>
              </View>
            </View>

            <Text className="text-text-primary font-bold text-base mx-4 mt-5 mb-2">
              My Listings
            </Text>
          </View>
        }
        renderItem={({ item: p }) => (
          <View className="mx-4 bg-white rounded-2xl p-4 mb-3 border border-border flex-row gap-3">
            {p.images.length > 0 ? (
              <Image
                source={{ uri: p.images[0] }}
                className="w-20 h-20 rounded-xl"
                resizeMode="cover"
              />
            ) : (
              <View className="w-20 h-20 rounded-xl bg-background items-center justify-center">
                <Ionicons name="image-outline" size={28} color="#ADB5BD" />
              </View>
            )}
            <View className="flex-1 justify-between">
              <Text className="text-text-primary font-semibold" numberOfLines={2}>
                {p.title}
              </Text>
              <Text className="text-primary font-bold">
                ₹{p.price.toLocaleString("en-IN")}
              </Text>
              <View className="flex-row items-center justify-between">
                <Text
                  className={`text-xs font-medium ${
                    p.sold ? "text-danger" : "text-success"
                  }`}
                >
                  {p.sold ? "Sold" : "Active"}
                </Text>
                <TouchableOpacity onPress={() => handleDeleteListing(p.id)}>
                  <Ionicons name="trash-outline" size={18} color="#DC3545" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-10 gap-2">
              <Ionicons name="pricetag-outline" size={40} color="#ADB5BD" />
              <Text className="text-text-muted">No listings yet</Text>
            </View>
          ) : (
            <ActivityIndicator color="#FF6B35" className="py-10" />
          )
        }
        ListFooterComponent={
          <View className="mx-4 mt-4 mb-8">
            <TouchableOpacity
              className="bg-danger/10 rounded-xl py-4 items-center flex-row justify-center gap-2"
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={18} color="#DC3545" />
              <Text className="text-danger font-semibold">Sign Out</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}
