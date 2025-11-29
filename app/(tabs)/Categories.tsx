import { getApp } from "@react-native-firebase/app";
import { collection, getDocs, getFirestore, query, where } from "@react-native-firebase/firestore";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../_context/ThemeContext";

export default function Categories() {
  const router = useRouter();
  const { difficulty } = useLocalSearchParams();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!difficulty) return;
      try {
        const app = getApp();
        const db = getFirestore(app);

        const q = query(
          collection(db, "questions"),
          where("difficulty", "==", difficulty)
        );

        const snapshot = await getDocs(q);

        const allCategories = snapshot.docs.map((doc) => doc.data().category);
        const uniqueCategories = [...new Set(allCategories)];

        const list = uniqueCategories.map((cat) => ({
          id: cat,
        }));

        setCategories(list);
      } catch (error) {
        console.error("Error fetching categories: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [difficulty]);

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <ActivityIndicator size="large" color={isDark ? "#FFD700" : "#4CAF50"} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
      ]}
    >
      <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
        📚 Select Category
      </Text>

      {categories.map((cat) => (
        <TouchableOpacity
          key={cat.id}
          style={[
            styles.button,
            { backgroundColor: isDark ? "#444" : "#4CAF50" },
          ]}
          onPress={() =>
            router.push({
              pathname: "/Trivia",
              params: { category: cat.id, difficulty },
            })
          }
        >
          <Text style={styles.buttonText}>{cat.id}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginVertical: 10,
    width: "90%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "600",
  },
});
