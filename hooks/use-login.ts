import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function useLogin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem("user_id");
        const storedUsername = await AsyncStorage.getItem("username");

        if (storedUserId && storedUsername) {
          setUserId(parseInt(storedUserId, 10));
          setUsername(storedUsername);
          setIsLoggedIn(true);
        }
      } catch (error) {
        console.error("Error checking login status:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkLogin();
  }, []);

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("user_id");
      await AsyncStorage.removeItem("username");
      setIsLoggedIn(false);
      setUserId(null);
      setUsername(null);
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return {
    isLoggedIn,
    userId,
    username,
    isLoading,
    logout,
  };
}
