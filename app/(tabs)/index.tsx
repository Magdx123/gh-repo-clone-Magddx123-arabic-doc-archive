import { ScrollView, Text, View, Pressable, StyleSheet, I18nManager } from "react-native";
import { useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { ScreenContainer } from "@/components/screen-container";
import { useDocuments } from "@/lib/documents-context";
import { CATEGORIES } from "@/lib/documents-data";
import { useColors } from "@/hooks/use-colors";

// Force RTL for Arabic
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function HomeScreen() {
  const { getStats } = useDocuments();
  const colors = useColors();
  const router = useRouter();
  const stats = getStats();

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground" style={styles.rtlText}>
            تصنيف الوثائق
          </Text>
          <Text className="text-base text-muted mt-1" style={styles.rtlText}>
            إدارة وتصنيف الوثائق التاريخية
          </Text>
        </View>

        {/* Stats Cards */}
        <View className="flex-row gap-3 mb-6">
          <Pressable
            onPress={() => router.push({ pathname: "/(tabs)/documents", params: { filter: "all" } })}
            style={({ pressed }) => [styles.statCard, { backgroundColor: colors.surface, flex: 1, opacity: pressed ? 0.7 : 1 }]}
          >
            <MaterialIcons name="description" size={28} color={colors.primary} />
            <Text className="text-2xl font-bold text-foreground mt-2">{stats.total}</Text>
            <Text className="text-xs text-muted mt-1" style={styles.rtlText}>إجمالي الوثائق</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push({ pathname: "/(tabs)/documents", params: { filter: "classified" } })}
            style={({ pressed }) => [styles.statCard, { backgroundColor: colors.surface, flex: 1, opacity: pressed ? 0.7 : 1 }]}
          >
            <MaterialIcons name="check-circle" size={28} color={colors.success} />
            <Text className="text-2xl font-bold text-foreground mt-2">{stats.classified}</Text>
            <Text className="text-xs text-muted mt-1" style={styles.rtlText}>مصنّفة</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push({ pathname: "/(tabs)/documents", params: { filter: "unclassified" } })}
            style={({ pressed }) => [styles.statCard, { backgroundColor: colors.surface, flex: 1, opacity: pressed ? 0.7 : 1 }]}
          >
            <MaterialIcons name="help-outline" size={28} color={colors.warning} />
            <Text className="text-2xl font-bold text-foreground mt-2">{stats.unclassified}</Text>
            <Text className="text-xs text-muted mt-1" style={styles.rtlText}>غير مصنّفة</Text>
          </Pressable>
        </View>

        {/* Progress Bar */}
        <View className="bg-surface rounded-xl p-4 mb-6" style={styles.cardShadow}>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-semibold text-foreground" style={styles.rtlText}>
              تقدم التصنيف
            </Text>
            <Text className="text-sm text-primary font-bold">
              {stats.total > 0 ? Math.round((stats.classified / stats.total) * 100) : 0}%
            </Text>
          </View>
          <View className="h-3 bg-border rounded-full overflow-hidden">
            <View
              className="h-full bg-primary rounded-full"
              style={{ width: `${stats.total > 0 ? (stats.classified / stats.total) * 100 : 0}%` }}
            />
          </View>
        </View>

        {/* Categories Section */}
        <Text className="text-lg font-bold text-foreground mb-3" style={styles.rtlText}>
          الفئات
        </Text>

        <View className="gap-3">
          {CATEGORIES.map((category) => {
            const count = stats.byCategory[category.id] || 0;
            return (
              <Pressable
                key={category.id}
                onPress={() => router.push({ pathname: "/(tabs)/documents", params: { filter: category.id } })}
                style={({ pressed }) => [
                  styles.categoryCard,
                  { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <View className="flex-row items-center" style={{ gap: 12 }}>
                  <View
                    style={[styles.categoryIcon, { backgroundColor: category.color + "20" }]}
                  >
                    <MaterialIcons
                      name={category.icon}
                      size={24}
                      color={category.color}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground" style={styles.rtlText}>
                      {category.label}
                    </Text>
                    <Text className="text-xs text-muted mt-0.5" style={styles.rtlText}>
                      {count} {count === 1 ? "وثيقة" : "وثائق"}
                    </Text>
                  </View>
                  <View
                    className="rounded-full px-3 py-1"
                    style={{ backgroundColor: category.color + "15" }}
                  >
                    <Text style={{ color: category.color, fontWeight: "700", fontSize: 14 }}>
                      {count}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Quick Action: Unclassified */}
        {stats.unclassified > 0 && (
          <Pressable
            onPress={() => router.push({ pathname: "/(tabs)/documents", params: { filter: "unclassified" } })}
            style={({ pressed }) => [
              styles.quickAction,
              { backgroundColor: colors.warning + "15", borderColor: colors.warning + "40", opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <MaterialIcons name="play-arrow" size={24} color={colors.warning} />
            <View className="flex-1 mr-3">
              <Text className="text-sm font-semibold text-foreground" style={styles.rtlText}>
                ابدأ التصنيف
              </Text>
              <Text className="text-xs text-muted" style={styles.rtlText}>
                {stats.unclassified} وثيقة بحاجة للتصنيف
              </Text>
            </View>
          </Pressable>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rtlText: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  statCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryCard: {
    borderRadius: 14,
    padding: 14,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickAction: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    gap: 12,
  },
});
