import { getApp } from "@react-native-firebase/app";
import { collection, getDocs, getFirestore } from "@react-native-firebase/firestore";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../_context/ThemeContext";

// Helper to make difficulty labels more readable
const difficultyLabels: { [key: string]: string } = {
  Elementary: "Elementary (Easy)",
  HighSchool: "High School (Normal)",
  College: "College (Hard)",
};

// Custom order mapping
const difficultyOrder: { [key: string]: number } = {
  Elementary: 1,
  HighSchool: 2,
  College: 3,
};

export default function Difficulty() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [difficulties, setDifficulties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDifficulties = async () => {
      try {
        const app = getApp();
        const db = getFirestore(app);
        const querySnapshot = await getDocs(collection(db, "questions"));

        const allDifficulties = querySnapshot.docs.map(
          (doc) => doc.data().difficulty
        );
        const uniqueDifficulties = [...new Set(allDifficulties)];

        const list = uniqueDifficulties.map((d) => ({
          id: d,
          label: difficultyLabels[d] || d,
        }));

        // ✅ Sort them in the desired order
        list.sort(
          (a, b) =>
            (difficultyOrder[a.id] || 99) - (difficultyOrder[b.id] || 99)
        );

        setDifficulties(list);
      } catch (error) {
        console.error("Error fetching difficulties:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDifficulties();
  }, []);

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
      <Text
        style={[
          styles.title,
          { color: isDark ? "#FFD700" : "#222" },
        ]}
      >
        🎓 Select Difficulty
      </Text>

      {difficulties.map((d) => (
        <TouchableOpacity
          key={d.id}
          style={[
            styles.button,
            { backgroundColor: isDark ? "#444" : "#4CAF50" }, // ✅ same as Categories
          ]}
          onPress={() =>
            router.push({
              pathname: "/Categories",
              params: { difficulty: d.id },
            })
          }
        >
          <Text style={styles.buttonText}>{d.label}</Text>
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
    textAlign: "center",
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
