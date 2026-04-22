import { useState, useMemo } from "react";
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  Dimensions,
  I18nManager,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useDocuments } from "@/lib/documents-context";
import { CATEGORIES } from "@/lib/documents-data";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

I18nManager.allowRTL(true);

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function DocumentDetailScreen() {
  const { documents, classifyDocument } = useDocuments();
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; index: string }>();

  const currentDoc = useMemo(
    () => documents.find((d) => d.id === params.id),
    [documents, params.id]
  );

  const currentIndex = useMemo(() => {
    if (params.index) return parseInt(params.index, 10);
    return documents.findIndex((d) => d.id === params.id);
  }, [documents, params.id, params.index]);

  const [showCategories, setShowCategories] = useState(false);

  if (!currentDoc) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]} className="items-center justify-center">
        <Text className="text-base text-muted">الوثيقة غير موجودة</Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginTop: 16 })}
        >
          <Text className="text-primary font-semibold">العودة</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const handleClassify = (categoryId: string | null) => {
    classifyDocument(currentDoc.id, categoryId);
    setShowCategories(false);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const goToDocument = (direction: "prev" | "next") => {
    const newIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < documents.length) {
      const doc = documents[newIndex];
      router.setParams({ id: doc.id, index: newIndex.toString() });
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  };

  const currentCategory = CATEGORIES.find((c) => c.id === currentDoc.category);

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
        >
          <MaterialIcons name="close" size={22} color={colors.foreground} />
        </Pressable>
        <Text className="text-sm text-muted">
          {currentIndex + 1} / {documents.length}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Document Image */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        maximumZoomScale={3}
        minimumZoomScale={1}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: currentDoc.imageUrl }}
          style={[styles.fullImage, { width: SCREEN_WIDTH }]}
          contentFit="contain"
          placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
          transition={300}
        />
      </ScrollView>

      {/* Bottom Panel */}
      <View className="bg-surface px-4 pt-3 pb-4" style={styles.bottomPanel}>
        {/* Title */}
        <Text
          className="text-sm font-semibold text-foreground mb-3"
          numberOfLines={2}
          style={styles.rtlText}
        >
          {currentDoc.title}
        </Text>

        {/* Category Selection */}
        {showCategories ? (
          <View className="mb-3">
            <Text className="text-xs text-muted mb-2" style={styles.rtlText}>
              اختر الفئة:
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {CATEGORIES.map((cat) => {
                const isSelected = currentDoc.category === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => handleClassify(cat.id)}
                    style={({ pressed }) => [
                      styles.categoryChip,
                      {
                        backgroundColor: isSelected ? cat.color : cat.color + "15",
                        borderColor: cat.color,
                        borderWidth: 1,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <MaterialIcons
                      name={cat.icon}
                      size={16}
                      color={isSelected ? "#FFFFFF" : cat.color}
                    />
                    <Text
                      style={{
                        color: isSelected ? "#FFFFFF" : cat.color,
                        fontSize: 13,
                        fontWeight: "600",
                        marginRight: 4,
                      }}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
              {currentDoc.category && (
                <Pressable
                  onPress={() => handleClassify(null)}
                  style={({ pressed }) => [
                    styles.categoryChip,
                    {
                      backgroundColor: colors.error + "15",
                      borderColor: colors.error,
                      borderWidth: 1,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <MaterialIcons name="close" size={16} color={colors.error} />
                  <Text style={{ color: colors.error, fontSize: 13, fontWeight: "600", marginRight: 4 }}>
                    إزالة
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <Pressable
            onPress={() => setShowCategories(true)}
            style={({ pressed }) => [
              styles.classifyButton,
              {
                backgroundColor: currentCategory ? currentCategory.color + "15" : colors.primary + "15",
                borderColor: currentCategory ? currentCategory.color : colors.primary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <MaterialIcons
              name={currentCategory ? currentCategory.icon : "label"}
              size={18}
              color={currentCategory ? currentCategory.color : colors.primary}
            />
            <Text
              style={{
                color: currentCategory ? currentCategory.color : colors.primary,
                fontSize: 14,
                fontWeight: "600",
                marginRight: 6,
              }}
            >
              {currentCategory ? currentCategory.label : "تصنيف الوثيقة"}
            </Text>
          </Pressable>
        )}

        {/* Navigation Buttons */}
        <View className="flex-row items-center justify-between mt-3">
          <Pressable
            onPress={() => goToDocument("next")}
            disabled={currentIndex >= documents.length - 1}
            style={({ pressed }) => [
              styles.navButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: currentIndex >= documents.length - 1 ? 0.3 : pressed ? 0.7 : 1,
              },
            ]}
          >
            <MaterialIcons name="arrow-forward" size={20} color={colors.foreground} />
            <Text className="text-sm font-medium text-foreground mr-1">التالي</Text>
          </Pressable>

          <Pressable
            onPress={() => goToDocument("prev")}
            disabled={currentIndex <= 0}
            style={({ pressed }) => [
              styles.navButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: currentIndex <= 0 ? 0.3 : pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text className="text-sm font-medium text-foreground ml-1">السابق</Text>
            <MaterialIcons name="arrow-back" size={20} color={colors.foreground} />
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rtlText: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  fullImage: {
    height: Dimensions.get("window").height * 0.55,
  },
  bottomPanel: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  classifyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 4,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
});
