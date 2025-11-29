import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../_context/ThemeContext";

export default function MainMenu() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [rickRoll, setRickRoll] = useState(false);
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [glowCorner, setGlowCorner] = useState<string | null>(null);
  const glowAnim = useRef(new Animated.Value(0)).current;

  const passcodeSequence = ["LT", "RB", "LB", "RT"];

  const handleCornerPress = (corner: string) => {
    setGlowCorner(corner);
    triggerGlow();

    if (corner === passcodeSequence[sequenceIndex]) {
      const nextIndex = sequenceIndex + 1;
      if (nextIndex === passcodeSequence.length) {
        setRickRoll(true);
        setSequenceIndex(0);
      } else {
        setSequenceIndex(nextIndex);
      }
    } else {
      setSequenceIndex(0);
    }
  };

  const triggerGlow = () => {
    glowAnim.setValue(0);
    Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1, duration: 100, useNativeDriver: false }),
      Animated.timing(glowAnim, { toValue: 0, duration: 100, useNativeDriver: false }),
    ]).start(() => setGlowCorner(null));
  };

  const glowStyle = (corner: string) => {
    if (glowCorner !== corner) return {};
    const baseColor = isDark ? "#2A2A3A" : "#F5F5F5";
    return {
      opacity: glowAnim,
      backgroundColor: baseColor,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: baseColor,
      shadowColor: baseColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 15,
    };
  };

  if (rickRoll) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? "#1E1E2C" : "#fff" }]}>
        <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
          You thought there's a secret cheat mode?
        </Text>
        <Image
          source={{ uri: "https://media.giphy.com/media/Vuw9m5wXviFIQ/giphy.gif" }}
          style={styles.gif}
          resizeMode="contain"
        />
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#FF5722", marginTop: 20 }]}
          onPress={() => setRickRoll(false)}
        >
          <Text style={styles.buttonText}>⬅ Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#1E1E2C" : "#fff" }]}>
      <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
        Apollo Trivia
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#4CAF50" }]}
        onPress={() => router.push("/Difficulty")}
      >
        <Text style={styles.buttonText}>▶ Play</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#FF5722" }]}
        onPress={() => router.push("/Endless")}
      >
        <Text style={styles.buttonText}>Time Attack</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#2196F3" }]}
        onPress={() => router.push("/Settings")}
      >
        <Text style={styles.buttonText}>⚙ Settings</Text>
      </TouchableOpacity>

      {["LT", "RT", "LB", "RB"].map((corner) => (
        <Animated.View
          key={corner}
          style={[styles.invisibleCorner, glowStyle(corner), cornerPositions[corner]]}
        >
          <TouchableOpacity style={{ flex: 1 }} onPress={() => handleCornerPress(corner)} />
        </Animated.View>
      ))}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: isDark ? "#ccc" : "#555" }]}>
          Test your knowledge & have fun!
        </Text>
      </View>
    </View>
  );
}

const cornerPositions: { [key: string]: any } = {
  LT: { top: 10, left: 10 },
  RT: { top: 10, right: 10 },
  LB: { bottom: 10, left: 10 },
  RB: { bottom: 10, right: 10 },
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 34, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 14,
    marginVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
    alignItems: "center",
    width: "80%",
  },
  buttonText: { color: "#fff", fontSize: 20, fontWeight: "bold", textAlign: "center" },
  footer: { marginTop: 60 },
  footerText: { fontSize: 16, textAlign: "center" },
  gif: { width: 300, height: 200, marginVertical: 20, borderRadius: 12 },
  invisibleCorner: {
    position: "absolute",
    width: 60,
    height: 60,
    opacity: 0.01,
  },
});
