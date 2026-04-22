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
import * as DocumentPicker from "expo-document-picker";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

I18nManager.allowRTL(true);

export default function UploadScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const colors = useColors();

  const uploadMutation = trpc.uploads.uploadDocument.useMutation();

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
      });

      if (!result.canceled && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert("خطأ", "فشل اختيار الملف");
    }
  };

  const handleUpload = async () => {
    if (!title.trim()) {
      Alert.alert("خطأ", "الرجاء إدخال عنوان المستند");
      return;
    }

    if (!selectedFile) {
      Alert.alert("خطأ", "الرجاء اختيار ملف");
      return;
    }

    setIsLoading(true);
    try {
      // In a real app, you would upload the file to S3 first
      // For now, we'll simulate the upload
      const fileUrl = `https://example.com/documents/${selectedFile.name}`;

      await uploadMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || undefined,
        fileUrl,
        fileName: selectedFile.name,
        fileSize: selectedFile.size || 0,
      });

      Alert.alert("نجاح", "تم رفع المستند بنجاح. سيتم إخطارك عند الموافقة عليه.");
      
      // Reset form
      setTitle("");
      setDescription("");
      setCategory("");
      setSelectedFile(null);
    } catch (error: any) {
      Alert.alert("خطأ", error.message || "فشل رفع المستند");
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { id: "ijara", label: "إجارة" },
    { id: "waqf", label: "وقف" },
    { id: "shira", label: "شراء" },
    { id: "wakala", label: "وكالة" },
    { id: "mirath", label: "ميراث" },
    { id: "other", label: "أخرى" },
  ];

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground" style={styles.rtlText}>
            رفع مستند جديد
          </Text>
          <Text className="text-sm text-muted mt-1" style={styles.rtlText}>
            شارك مستنداتك مع المجتمع
          </Text>
        </View>

        {/* Form */}
        <View className="gap-4 mb-6">
          {/* Title Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
              عنوان المستند
            </Text>
            <View
              className="flex-row items-center bg-surface rounded-xl px-4"
              style={{ minHeight: 48 }}
            >
              <MaterialIcons name="title" size={20} color={colors.muted} />
              <TextInput
                className="flex-1 text-foreground mx-3"
                placeholder="أدخل عنوان المستند"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
                editable={!isLoading}
                style={[styles.rtlText, { fontSize: 14, paddingVertical: 12 }]}
              />
            </View>
          </View>

          {/* Description Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
              الوصف (اختياري)
            </Text>
            <TextInput
              className="bg-surface text-foreground rounded-xl px-4 py-3"
              placeholder="أضف وصفاً للمستند"
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              editable={!isLoading}
              multiline
              numberOfLines={4}
              style={[styles.rtlText, { fontSize: 14, textAlignVertical: "top" }]}
            />
          </View>

          {/* Category Selection */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
              الفئة (اختياري)
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {categories.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategory(category === cat.id ? "" : cat.id)}
                  style={({ pressed }) => [
                    styles.categoryButton,
                    {
                      backgroundColor: category === cat.id ? colors.primary : colors.surface,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: category === cat.id ? "#FFFFFF" : colors.foreground,
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* File Selection */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
              اختر الملف
            </Text>
            <Pressable
              onPress={handlePickDocument}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.fileButton,
                {
                  borderColor: colors.primary,
                  backgroundColor: colors.primary + "10",
                  opacity: isLoading ? 0.6 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <MaterialIcons name="cloud-upload" size={24} color={colors.primary} />
              <Text className="text-sm font-semibold mt-2" style={{ color: colors.primary }}>
                {selectedFile ? selectedFile.name : "اختر صورة أو ملف PDF"}
              </Text>
              {selectedFile && (
                <Text className="text-xs text-muted mt-1">
                  {(selectedFile.size! / 1024 / 1024).toFixed(2)} MB
                </Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Upload Button */}
        <Pressable
          onPress={handleUpload}
          disabled={isLoading || !title.trim() || !selectedFile}
          style={({ pressed }) => [
            styles.uploadButton,
            {
              backgroundColor: colors.primary,
              opacity: isLoading || !title.trim() || !selectedFile ? 0.5 : pressed ? 0.8 : 1,
            },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <View className="flex-row items-center" style={{ gap: 8 }}>
              <MaterialIcons name="upload" size={20} color="#FFFFFF" />
              <Text className="font-bold text-white">رفع المستند</Text>
            </View>
          )}
        </Pressable>

        {/* Info Box */}
        <View
          className="mt-6 p-4 rounded-xl"
          style={{ backgroundColor: colors.warning + "15", borderLeftWidth: 4, borderLeftColor: colors.warning }}
        >
          <Text className="text-xs text-foreground leading-5" style={styles.rtlText}>
            <Text className="font-bold">ملاحظة:</Text> سيتم مراجعة المستندات المرفوعة قبل نشرها. سيتم إخطارك بالبريد الإلكتروني عند الموافقة أو الرفض.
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
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  fileButton: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadButton: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
