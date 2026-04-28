import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoryFilter } from "../../components/CategoryFilter";
import { ProductCard } from "../../components/ProductCard";
import { productApi } from "../../services/api";
import { Category, Product } from "../../types";

const PAGE_SIZE = 20;

export default function HomeScreen() {
  const [products, setProducts]     = useState<Product[]>([]);
  const [category, setCategory]     = useState<Category>("All");
  const [query, setQuery]           = useState("");
  const [page, setPage]             = useState(0);
  const [hasMore, setHasMore]       = useState(true);
  const [loading, setLoading]       = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(
    async (reset = false) => {
      if (loading) return;
      setLoading(true);

      const currentPage = reset ? 0 : page;
      try {
        const res = await productApi.list({
          q:        query || undefined,
          category: category === "All" ? undefined : category,
          page:     currentPage,
          size:     PAGE_SIZE,
        });

        if (reset) {
          setProducts(res.content);
        } else {
          setProducts((prev) => [...prev, ...res.content]);
        }

        setPage(currentPage + 1);
        setHasMore(currentPage + 1 < res.totalPages);
      } catch {
        // handle silently; a toast lib can be wired here
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [query, category, page, loading]
  );

  // Reset on filter/search change
  useEffect(() => {
    setPage(0);
    setHasMore(true);
    fetchProducts(true);
  }, [category, query]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(0);
    fetchProducts(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="px-4 pt-2 pb-0 bg-white">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-2xl font-bold text-text-primary">
            B<Text className="text-primary">&amp;</Text>S
          </Text>
          <Text className="text-text-secondary text-sm">Buy &amp; Sell near you</Text>
        </View>

        {/* Search bar */}
        <View className="flex-row items-center bg-background border border-border rounded-xl px-3 py-2 gap-2">
          <Ionicons name="search-outline" size={18} color="#6C757D" />
          <TextInput
            className="flex-1 text-text-primary text-sm"
            placeholder="Search listings…"
            value={query}
            onChangeText={(t) => {
              setQuery(t);
            }}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Category chips */}
      <View className="bg-white border-b border-border">
        <CategoryFilter selected={category} onSelect={setCategory} />
      </View>

      {/* Listings */}
      <FlatList
        data={products}
        keyExtractor={(p) => p.id.toString()}
        renderItem={({ item }) => <ProductCard product={item} />}
        contentContainerClassName="px-4 pt-4 pb-8"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FF6B35"
          />
        }
        onEndReached={() => hasMore && !loading && fetchProducts()}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loading && products.length > 0 ? (
            <ActivityIndicator color="#FF6B35" className="py-4" />
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-20 gap-3">
              <Ionicons name="search-outline" size={48} color="#ADB5BD" />
              <Text className="text-text-muted text-base">No listings found</Text>
              <Text className="text-text-muted text-sm">
                Try a different keyword or category
              </Text>
            </View>
          ) : (
            <ActivityIndicator color="#FF6B35" className="py-20" />
          )
        }
      />
    </SafeAreaView>
  );
}
