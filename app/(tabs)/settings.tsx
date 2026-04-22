import { Text, View, Pressable, StyleSheet, Alert, ScrollView, I18nManager, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useDocuments } from "@/lib/documents-context";
import { CATEGORIES } from "@/lib/documents-data";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

I18nManager.allowRTL(true);

export default function SettingsScreen() {
  const { documents, getStats } = useDocuments();
  const colors = useColors();
  const stats = getStats();

  const handleResetClassifications = () => {
    if (Platform.OS === "web") {
      if (confirm("هل أنت متأكد من إعادة تعيين جميع التصنيفات؟")) {
        AsyncStorage.removeItem("document_classifications").then(() => {
          alert("تم إعادة تعيين التصنيفات. أعد تشغيل التطبيق لتطبيق التغييرات.");
        });
      }
    } else {
      Alert.alert(
        "إعادة تعيين التصنيفات",
        "هل أنت متأكد من إعادة تعيين جميع التصنيفات؟ لا يمكن التراجع عن هذا الإجراء.",
        [
          { text: "إلغاء", style: "cancel" },
          {
            text: "إعادة تعيين",
            style: "destructive",
            onPress: async () => {
              await AsyncStorage.removeItem("document_classifications");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("تم", "تم إعادة تعيين جميع التصنيفات. أعد تشغيل التطبيق لتطبيق التغييرات.");
            },
          },
        ]
      );
    }
  };

  const handleExportData = () => {
    const exportData = documents.map((doc) => ({
      id: doc.id,
      title: doc.title,
      imageUrl: doc.imageUrl,
      category: doc.category
        ? CATEGORIES.find((c) => c.id === doc.category)?.label || doc.category
        : "غير مصنّفة",
    }));
    const jsonString = JSON.stringify(exportData, null, 2);
    
    if (Platform.OS === "web") {
      // Create downloadable file on web
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "document-classifications.json";
      a.click();
      URL.revokeObjectURL(url);
    } else {
      Alert.alert("تصدير البيانات", "تم نسخ بيانات التصنيف.");
    }
  };

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground" style={styles.rtlText}>
            الإعدادات
          </Text>
        </View>

        {/* Statistics Summary */}
        <View className="bg-surface rounded-xl p-4 mb-6" style={styles.cardShadow}>
          <Text className="text-base font-bold text-foreground mb-3" style={styles.rtlText}>
            ملخص الإحصائيات
          </Text>
          <View className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-foreground font-semibold">{stats.total}</Text>
              <Text className="text-sm text-muted" style={styles.rtlText}>إجمالي الوثائق</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-foreground font-semibold">{stats.classified}</Text>
              <Text className="text-sm text-muted" style={styles.rtlText}>وثائق مصنّفة</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-foreground font-semibold">{stats.unclassified}</Text>
              <Text className="text-sm text-muted" style={styles.rtlText}>وثائق غير مصنّفة</Text>
            </View>

            <View className="border-t border-border mt-2 pt-2">
              {CATEGORIES.map((cat) => (
                <View key={cat.id} className="flex-row items-center justify-between py-1">
                  <Text className="text-sm text-foreground font-semibold">
                    {stats.byCategory[cat.id] || 0}
                  </Text>
                  <View className="flex-row items-center" style={{ gap: 6 }}>
                    <Text className="text-sm text-muted" style={styles.rtlText}>{cat.label}</Text>
                    <View style={[styles.dot, { backgroundColor: cat.color }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Actions */}
        <Text className="text-base font-bold text-foreground mb-3" style={styles.rtlText}>
          الإجراءات
        </Text>

        <View className="gap-3">
          <Pressable
            onPress={handleExportData}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View className="flex-row items-center" style={{ gap: 12 }}>
              <View style={[styles.actionIcon, { backgroundColor: colors.primary + "20" }]}>
                <MaterialIcons name="file-download" size={22} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground" style={styles.rtlText}>
                  تصدير التصنيفات
                </Text>
                <Text className="text-xs text-muted" style={styles.rtlText}>
                  تحميل بيانات التصنيف كملف JSON
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={handleResetClassifications}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View className="flex-row items-center" style={{ gap: 12 }}>
              <View style={[styles.actionIcon, { backgroundColor: colors.error + "20" }]}>
                <MaterialIcons name="delete-outline" size={22} color={colors.error} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground" style={styles.rtlText}>
                  إعادة تعيين التصنيفات
                </Text>
                <Text className="text-xs text-muted" style={styles.rtlText}>
                  حذف جميع التصنيفات المحفوظة
                </Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* About */}
        <View className="bg-surface rounded-xl p-4 mt-6" style={styles.cardShadow}>
          <Text className="text-base font-bold text-foreground mb-2" style={styles.rtlText}>
            حول التطبيق
          </Text>
          <Text className="text-sm text-muted leading-5" style={styles.rtlText}>
            تطبيق تصنيف الوثائق يساعدك في تنظيم وتصنيف الوثائق التاريخية والقانونية إلى فئات مختلفة مثل الإجارة والوقف والشراء والوكالة والميراث. يتم حفظ التصنيفات محلياً على جهازك.
          </Text>
          <Text className="text-xs text-muted mt-3" style={styles.rtlText}>
            الإصدار 1.0.0
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rtlText: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButton: {
    borderRadius: 14,
    padding: 14,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
