import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { userApi } from "../../services/api";
import { Order } from "../../types";

type Tab = "buying" | "selling";

const STATUS_STYLE: Record<Order["status"], { bg: string; text: string; label: string }> = {
  PENDING:   { bg: "bg-warning/15",  text: "text-yellow-700", label: "Pending"   },
  CONFIRMED: { bg: "bg-primary/15",  text: "text-primary",    label: "Confirmed" },
  COMPLETED: { bg: "bg-success/15",  text: "text-success",    label: "Completed" },
  CANCELLED: { bg: "bg-danger/15",   text: "text-danger",     label: "Cancelled" },
};

export default function OrdersScreen() {
  const [tab, setTab]           = useState<Tab>("buying");
  const [orders, setOrders]     = useState<Order[]>([]);
  const [loading, setLoading]   = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function load(refresh = false) {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data =
        tab === "buying"
          ? await userApi.myBuyingOrders()
          : await userApi.mySellingOrders();
      setOrders(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, [tab]);

  async function updateStatus(orderId: number, status: Order["status"]) {
    try {
      await userApi.updateOrderStatus(orderId, status);
      load();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? "Could not update status");
    }
  }

  function renderItem({ item: order }: { item: Order }) {
    const style = STATUS_STYLE[order.status];
    return (
      <View className="bg-white rounded-2xl p-4 mb-3 border border-border">
        <View className="flex-row justify-between items-start mb-2">
          <Text className="text-text-primary font-semibold flex-1 mr-2" numberOfLines={1}>
            {order.product.title}
          </Text>
          <View className={`rounded-full px-2 py-0.5 ${style.bg}`}>
            <Text className={`text-xs font-medium ${style.text}`}>{style.label}</Text>
          </View>
        </View>

        <Text className="text-primary font-bold text-base mb-1">
          ₹{order.product.price.toLocaleString("en-IN")}
        </Text>

        <Text className="text-text-muted text-xs mb-3">
          {tab === "buying" ? `Seller: ${order.seller.name}` : `Buyer: ${order.buyer.name}`}
          {"  ·  "}
          {new Date(order.createdAt).toLocaleDateString("en-IN")}
        </Text>

        {/* Seller actions */}
        {tab === "selling" && order.status === "PENDING" && (
          <View className="flex-row gap-2">
            <TouchableOpacity
              className="flex-1 bg-primary rounded-xl py-2 items-center"
              onPress={() => updateStatus(order.id, "CONFIRMED")}
            >
              <Text className="text-white text-sm font-semibold">Confirm</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-danger/10 rounded-xl py-2 items-center"
              onPress={() => updateStatus(order.id, "CANCELLED")}
            >
              <Text className="text-danger text-sm font-semibold">Decline</Text>
            </TouchableOpacity>
          </View>
        )}
        {tab === "selling" && order.status === "CONFIRMED" && (
          <TouchableOpacity
            className="bg-success/10 rounded-xl py-2 items-center"
            onPress={() => updateStatus(order.id, "COMPLETED")}
          >
            <Text className="text-success text-sm font-semibold">
              Mark as Handover Complete
            </Text>
          </TouchableOpacity>
        )}

        {/* Buyer cancel */}
        {tab === "buying" && order.status === "PENDING" && (
          <TouchableOpacity
            className="bg-danger/10 rounded-xl py-2 items-center"
            onPress={() => updateStatus(order.id, "CANCELLED")}
          >
            <Text className="text-danger text-sm font-semibold">Cancel Request</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="bg-white px-4 pt-2 pb-0">
        <Text className="text-2xl font-bold text-text-primary mb-3">Activity</Text>
        <View className="flex-row bg-background rounded-xl p-1 mb-0">
          {(["buying", "selling"] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              className={`flex-1 py-2 rounded-lg items-center ${tab === t ? "bg-primary" : ""}`}
              onPress={() => setTab(t)}
            >
              <Text
                className={`text-sm font-semibold ${
                  tab === t ? "text-white" : "text-text-secondary"
                }`}
              >
                {t === "buying" ? "Buying" : "Selling"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id.toString()}
        renderItem={renderItem}
        contentContainerClassName="px-4 pt-4 pb-8"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor="#FF6B35"
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-20 gap-3">
              <Ionicons name="receipt-outline" size={48} color="#ADB5BD" />
              <Text className="text-text-muted text-base">No orders yet</Text>
            </View>
          ) : (
            <ActivityIndicator color="#FF6B35" className="py-20" />
          )
        }
      />
    </SafeAreaView>
  );
}
