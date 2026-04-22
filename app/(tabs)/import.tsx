import { useState } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  StyleSheet,
  I18nManager,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

I18nManager.allowRTL(true);

export default function ImportScreen() {
  const [galleryUrl, setGalleryUrl] = useState("https://postimg.cc/gallery/BsxQxbC");
  const [isLoading, setIsLoading] = useState(false);
  const colors = useColors();

  const importMutation = trpc.postimg.importGallery.useMutation();

  const handleImport = async () => {
    if (!galleryUrl.trim()) {
      Alert.alert("خطأ", "الرجاء إدخال رابط المعرض");
      return;
    }

    setIsLoading(true);
    try {
      const result = await importMutation.mutateAsync({
        galleryUrl: galleryUrl.trim(),
      });

      Alert.alert("نجاح", result.message);
      setGalleryUrl("");
    } catch (error: any) {
      Alert.alert("خطأ", error.message || "فشل استيراد المستندات");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreview = async () => {
    if (!galleryUrl.trim()) {
      Alert.alert("خطأ", "الرجاء إدخال رابط المعرض");
      return;
    }

    Alert.alert(
      "معاينة المعرض",
      "سيتم تحميل معاينة الصور من المعرض. اضغط 'استيراد' لحفظ جميع الصور."
    )
  };

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground" style={styles.rtlText}>
            استيراد المستندات
          </Text>
          <Text className="text-sm text-muted mt-1" style={styles.rtlText}>
            حمّل المستندات من معرضك على postimg.cc
          </Text>
        </View>

        {/* Info Box */}
        <View
          className="p-4 rounded-xl mb-6"
          style={{ backgroundColor: colors.primary + "15", borderLeftWidth: 4, borderLeftColor: colors.primary }}
        >
          <Text className="text-xs text-foreground leading-5" style={styles.rtlText}>
            <Text className="font-bold">كيفية الاستخدام:</Text> انسخ رابط معرضك من postimg.cc والصقه أدناه، ثم اضغط "استيراد" لتحميل جميع الصور.
          </Text>
        </View>

        {/* URL Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
            رابط المعرض
          </Text>
          <View
            className="flex-row items-center bg-surface rounded-xl px-4"
            style={{ minHeight: 48 }}
          >
            <MaterialIcons name="link" size={20} color={colors.muted} />
            <TextInput
              className="flex-1 text-foreground mx-3"
              placeholder="https://postimg.cc/gallery/..."
              placeholderTextColor={colors.muted}
              value={galleryUrl}
              onChangeText={setGalleryUrl}
              editable={!isLoading}
              style={[styles.rtlText, { fontSize: 13, paddingVertical: 12 }]}
              returnKeyType="done"
            />
            {galleryUrl.length > 0 && (
              <Pressable
                onPress={() => setGalleryUrl("")}
                style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
              >
                <MaterialIcons name="close" size={20} color={colors.muted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Buttons */}
        <View className="gap-3 mb-6">
          <Pressable
            onPress={handlePreview}
            disabled={isLoading}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
                borderWidth: 1,
                opacity: isLoading ? 0.6 : pressed ? 0.8 : 1,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <View className="flex-row items-center" style={{ gap: 8 }}>
                <MaterialIcons name="preview" size={20} color={colors.primary} />
                <Text className="font-semibold" style={{ color: colors.primary }}>
                  معاينة
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={handleImport}
            disabled={isLoading}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: colors.primary,
                opacity: isLoading ? 0.6 : pressed ? 0.8 : 1,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <View className="flex-row items-center" style={{ gap: 8 }}>
                <MaterialIcons name="cloud-download" size={20} color="#FFFFFF" />
                <Text className="font-semibold text-white">استيراد</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Example */}
        <View className="bg-surface rounded-xl p-4">
          <Text className="text-sm font-bold text-foreground mb-3" style={styles.rtlText}>
            مثال على رابط المعرض:
          </Text>
          <Text
            className="text-xs text-muted font-mono"
            style={[styles.rtlText, { backgroundColor: colors.background, padding: 8, borderRadius: 6 }]}
          >
            https://postimg.cc/gallery/BsxQxbC
          </Text>
          <Text className="text-xs text-muted mt-3 leading-5" style={styles.rtlText}>
            يمكنك العثور على رابط معرضك بالذهاب إلى حسابك على postimg.cc والنقر على المعرض المطلوب.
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
  button: {
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
