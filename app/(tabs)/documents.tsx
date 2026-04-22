import { useState, useMemo, useCallback } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Dimensions,
  I18nManager,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, useLocalSearchParams } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { useDocuments } from "@/lib/documents-context";
import { CATEGORIES } from "@/lib/documents-data";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

I18nManager.allowRTL(true);

const SCREEN_WIDTH = Dimensions.get("window").width;
const NUM_COLUMNS = 2;
const CARD_GAP = 10;
const CARD_PADDING = 16;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_PADDING * 2 - CARD_GAP) / NUM_COLUMNS;

const ALL_FILTERS = [
  { id: "all", label: "الكل" },
  { id: "unclassified", label: "غير مصنّفة" },
  { id: "classified", label: "مصنّفة" },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

export default function DocumentsScreen() {
  const { documents } = useDocuments();
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{ filter?: string }>();

  const [activeFilter, setActiveFilter] = useState(params.filter || "all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDocuments = useMemo(() => {
    let filtered = documents;

    // Apply category filter
    if (activeFilter === "unclassified") {
      filtered = filtered.filter((doc) => doc.category === null);
    } else if (activeFilter === "classified") {
      filtered = filtered.filter((doc) => doc.category !== null);
    } else if (activeFilter !== "all") {
      filtered = filtered.filter((doc) => doc.category === activeFilter);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      filtered = filtered.filter((doc) => doc.title.toLowerCase().includes(query));
    }

    return filtered;
  }, [documents, activeFilter, searchQuery]);

  const getCategoryLabel = useCallback((categoryId: string | null) => {
    if (!categoryId) return "غير مصنّفة";
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    return cat?.label || "غير مصنّفة";
  }, []);

  const getCategoryColor = useCallback((categoryId: string | null) => {
    if (!categoryId) return "#9BA1A6";
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    return cat?.color || "#9BA1A6";
  }, []);

  const renderDocumentCard = useCallback(
    ({ item, index }: { item: (typeof documents)[0]; index: number }) => {
      const catColor = getCategoryColor(item.category);
      return (
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/document-detail",
              params: { id: item.id, index: index.toString() },
            })
          }
          style={({ pressed }) => [
            styles.documentCard,
            {
              backgroundColor: colors.surface,
              width: CARD_WIDTH,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.documentImage}
            contentFit="cover"
            placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
            transition={200}
          />
          <View className="p-2">
            <Text
              className="text-xs text-foreground font-medium"
              numberOfLines={1}
              style={styles.rtlText}
            >
              {item.title}
            </Text>
            <View className="flex-row items-center mt-1" style={{ gap: 4 }}>
              <View
                style={[styles.categoryDot, { backgroundColor: catColor }]}
              />
              <Text
                className="text-xs"
                style={[styles.rtlText, { color: catColor }]}
              >
                {getCategoryLabel(item.category)}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [colors, router, getCategoryColor, getCategoryLabel]
  );

  return (
    <ScreenContainer className="pt-2">
      {/* Header */}
      <View className="px-4 mb-3">
        <Text className="text-2xl font-bold text-foreground" style={styles.rtlText}>
          الوثائق
        </Text>
        <Text className="text-sm text-muted mt-1" style={styles.rtlText}>
          {filteredDocuments.length} وثيقة
        </Text>
      </View>

      {/* Search Bar */}
      <View className="px-4 mb-3">
        <View
          className="flex-row items-center bg-surface rounded-xl px-3"
          style={{ height: 44 }}
        >
          <MaterialIcons name="search" size={20} color={colors.muted} />
          <TextInput
            className="flex-1 text-foreground mx-2"
            placeholder="بحث في الوثائق..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.rtlText, { height: 44, fontSize: 14 }]}
            returnKeyType="done"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
              <MaterialIcons name="close" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Filter Chips */}
      <FlatList
        data={ALL_FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        style={{ flexGrow: 0, marginBottom: 12 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isActive = activeFilter === item.id;
          return (
            <Pressable
              onPress={() => setActiveFilter(item.id)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: isActive ? colors.primary : colors.surface,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: isActive ? "#FFFFFF" : colors.foreground },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        }}
      />

      {/* Documents Grid */}
      {filteredDocuments.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <MaterialIcons name="search-off" size={48} color={colors.muted} />
          <Text className="text-base text-muted mt-3" style={styles.rtlText}>
            لا توجد وثائق
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredDocuments}
          numColumns={NUM_COLUMNS}
          keyExtractor={(item) => item.id}
          renderItem={renderDocumentCard}
          contentContainerStyle={{ paddingHorizontal: CARD_PADDING, paddingBottom: 32 }}
          columnWrapperStyle={{ gap: CARD_GAP }}
          ItemSeparatorComponent={() => <View style={{ height: CARD_GAP }} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rtlText: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  documentCard: {
    borderRadius: 12,
    overflow: "hidden",
  },
  documentImage: {
    width: "100%",
    height: CARD_WIDTH * 1.3,
    backgroundColor: "#E5E7EB",
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
