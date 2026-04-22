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
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

I18nManager.allowRTL(true);

export default function LoginScreen() {
  const [username, setUsername] = useState("Magdx123");
  const [password, setPassword] = useState("131997Mm");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const colors = useColors();
  const router = useRouter();

  const loginMutation = trpc.customAuth.login.useMutation();

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("خطأ", "الرجاء إدخال اسم المستخدم وكلمة السر");
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginMutation.mutateAsync({
        username: username.trim(),
        password: password.trim(),
      });

      if (result.success) {
        // Save user info to AsyncStorage
        await AsyncStorage.setItem(
          "user_id",
          result.userId.toString()
        );
        await AsyncStorage.setItem("username", username.trim());

        // Navigate to home
        router.replace("/(tabs)");
      }
    } catch (error: any) {
      Alert.alert(
        "خطأ في الدخول",
        error.message || "فشل تسجيل الدخول. تحقق من بيانات الدخول."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer
      edges={["top", "bottom", "left", "right"]}
      className="flex-1 justify-center"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6">
          {/* Logo and Title */}
          <View className="items-center mb-8">
            <View
              className="w-20 h-20 rounded-full items-center justify-center mb-4"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <MaterialIcons name="security" size={40} color={colors.primary} />
            </View>
            <Text className="text-3xl font-bold text-foreground" style={styles.rtlText}>
              تسجيل الدخول
            </Text>
            <Text className="text-sm text-muted mt-2" style={styles.rtlText}>
              أدخل بيانات حسابك للمتابعة
            </Text>
          </View>

          {/* Form */}
          <View className="gap-4 mb-6">
            {/* Username Input */}
            <View>
              <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
                اسم المستخدم
              </Text>
              <View
                className="flex-row items-center bg-surface rounded-xl px-4"
                style={{ height: 48 }}
              >
                <MaterialIcons name="person" size={20} color={colors.muted} />
                <TextInput
                  className="flex-1 text-foreground mx-3"
                  placeholder="أدخل اسم المستخدم"
                  placeholderTextColor={colors.muted}
                  value={username}
                  onChangeText={setUsername}
                  editable={!isLoading}
                  style={[styles.rtlText, { fontSize: 14, height: 48 }]}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password Input */}
            <View>
              <Text className="text-sm font-semibold text-foreground mb-2" style={styles.rtlText}>
                كلمة السر
              </Text>
              <View
                className="flex-row items-center bg-surface rounded-xl px-4"
                style={{ height: 48 }}
              >
                <MaterialIcons name="lock" size={20} color={colors.muted} />
                <TextInput
                  className="flex-1 text-foreground mx-3"
                  placeholder="أدخل كلمة السر"
                  placeholderTextColor={colors.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                  style={[styles.rtlText, { fontSize: 14, height: 48 }]}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <MaterialIcons
                    name={showPassword ? "visibility" : "visibility-off"}
                    size={20}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Login Button */}
          <Pressable
            onPress={handleLogin}
            disabled={isLoading}
            style={({ pressed }) => [
              styles.loginButton,
              {
                backgroundColor: colors.primary,
                opacity: isLoading ? 0.6 : pressed ? 0.8 : 1,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text className="text-base font-bold text-white" style={styles.rtlText}>
                دخول
              </Text>
            )}
          </Pressable>

          {/* Info Box */}
          <View
            className="mt-6 p-4 rounded-xl"
            style={{ backgroundColor: colors.warning + "15", borderLeftWidth: 4, borderLeftColor: colors.warning }}
          >
            <Text className="text-xs text-foreground leading-5" style={styles.rtlText}>
              <Text className="font-bold">ملاحظة:</Text> هذا التطبيق متصل بحسابك على postimg.cc. يمكنك تحميل المستندات من معرضك مباشرة.
            </Text>
          </View>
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
  loginButton: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
