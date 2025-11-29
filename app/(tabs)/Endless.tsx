import { getApp } from "@react-native-firebase/app";
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "@react-native-firebase/firestore";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTheme } from "../_context/ThemeContext";

type Screen = "menu" | "game" | "leaderboard" | "enterName";

export default function TimeAttack() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [highScore, setHighScore] = useState<number | null>(null);
  const [screen, setScreen] = useState<Screen>("menu");
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [fetchingLeaderboard, setFetchingLeaderboard] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [nameConflict, setNameConflict] = useState(""); // 🔴 In-game conflict warning
  const [showQuitModal, setShowQuitModal] = useState(false);

  const app = getApp();
  const db = getFirestore(app);

  // Fetch questions
  useEffect(() => {
    const fetchAllQuestions = async () => {
      try {
        const qSnap = await getDocs(collection(db, "questions"));
        let allQuestions = qSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        allQuestions = allQuestions.sort(() => Math.random() - 0.5);
        setQuestions(allQuestions);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllQuestions();
  }, []);

  // Timer logic
  useEffect(() => {
    if (screen !== "game") return;
    if (timeLeft <= 0) {
      setScreen("enterName");
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, screen]);

  // Answer logic
  const handleAnswer = (option: string) => {
    if (questions[currentIndex].answer === option) {
      setScore((prev) => prev + 1);
      setTimeLeft((prev) => prev + 10);
    } else {
      setTimeLeft((prev) => Math.max(prev - 5, 0));
    }

    const nextIndex = (currentIndex + 1) % questions.length;
    setCurrentIndex(nextIndex);
  };

  // ✅ Save score with in-game conflict warning
  const saveScoreWithName = async () => {
    if (playerName.trim().length === 0) {
      setNameConflict("Please enter your name!");
      return;
    }

    try {
      const trimmedName = playerName.trim();

      const q = query(
        collection(db, "timeAttackScores"),
        where("playerName", "==", trimmedName)
      );
      const snap = await getDocs(q);

      if (!snap.empty) {
        const existingDoc = snap.docs[0];
        const existingData = existingDoc.data();

        if (score > existingData.score) {
          await updateDoc(existingDoc.ref, {
            score,
            timestamp: serverTimestamp(),
          });
          setNameConflict(""); // clear warning
        } else {
          setNameConflict(`Name "${trimmedName}" already exists on the leaderboard!`);
          return;
        }
      } else {
        await addDoc(collection(db, "timeAttackScores"), {
          score,
          playerName: trimmedName,
          timestamp: serverTimestamp(),
        });
        setNameConflict(""); // clear warning
      }

      if (highScore === null || score > highScore) setHighScore(score);

      // Reset game state
      setPlayerName("");
      setScore(0);
      setTimeLeft(60);
      setCurrentIndex(0);

      setTimeout(() => {
        setScreen("leaderboard");
        fetchLeaderboard();
      }, 0);
    } catch (err) {
      console.error("Error saving score:", err);
      setNameConflict("Error saving score. Please try again.");
    }
  };

  const fetchLeaderboard = async () => {
    setFetchingLeaderboard(true);
    try {
      const q = query(
        collection(db, "timeAttackScores"),
        orderBy("score", "desc"),
        limit(10)
      );
      const snap = await getDocs(q);
      const scores = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLeaderboard(scores);
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
    } finally {
      setFetchingLeaderboard(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <ActivityIndicator size="large" color={isDark ? "#FFD700" : "#2196F3"} />
      </View>
    );
  }

  // Leaderboard screen
  if (screen === "leaderboard") {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
          🏆 Leaderboard
        </Text>

        {fetchingLeaderboard ? (
          <ActivityIndicator
            size="large"
            color={isDark ? "#FFD700" : "#2196F3"}
          />
        ) : (
          <ScrollView style={{ width: "100%" }}>
            {leaderboard.map((item, idx) => (
              <Text
                key={item.id}
                style={[
                  styles.leaderboardItem,
                  { color: isDark ? "#fff" : "#222" },
                ]}
              >
                {idx + 1}. {item.playerName || "Unknown"} - {item.score}
              </Text>
            ))}
          </ScrollView>
        )}

        <Pressable
          style={[
            styles.bottomBackButton,
            { borderColor: isDark ? "#FFD700" : "#222" },
          ]}
          onPress={() => setTimeout(() => setScreen("menu"), 0)}
        >
          <Text
            style={[styles.buttonText, { color: isDark ? "#FFD700" : "#222" }]}
          >
            ⬅ Back
          </Text>
        </Pressable>
      </View>
    );
  }

  // Enter Name screen
  if (screen === "enterName") {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
          ⏱ Time’s Up!
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? "#ccc" : "#666" }]}>
          Your Score: {score}
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              borderColor: isDark ? "#FFD700" : "#ccc",
              color: isDark ? "#fff" : "#222",
            },
          ]}
          placeholder="Enter your name"
          placeholderTextColor={isDark ? "#aaa" : "#999"}
          value={playerName}
          onChangeText={(text) => {
            setPlayerName(text);
            setNameConflict(""); // clear warning when user types
          }}
        />
        {nameConflict !== "" && (
          <Text style={{ color: "red", marginBottom: 10, textAlign: "center" }}>
            {nameConflict}
          </Text>
        )}
        <Pressable style={styles.button} onPress={saveScoreWithName}>
          <Text style={styles.buttonText}>Submit Score</Text>
        </Pressable>
      </View>
    );
  }

  // Menu screen
  if (screen === "menu") {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
          ⏱ Time Attack
        </Text>
        <Pressable
          style={[
            styles.button,
            { backgroundColor: isDark ? "#444" : "#673AB7" },
          ]}
          onPress={() => setTimeout(() => setScreen("game"), 0)}
        >
          <Text style={styles.buttonText}>Start Game</Text>
        </Pressable>
        <Pressable
          style={[
            styles.button,
            { backgroundColor: isDark ? "#FFA500" : "#FF9800" },
          ]}
          onPress={() => {
            fetchLeaderboard();
            setTimeout(() => setScreen("leaderboard"), 0);
          }}
        >
          <Text style={styles.buttonText}>View Leaderboard</Text>
        </Pressable>
        {highScore !== null && (
          <Text style={[styles.highScore, { color: "#4CAF50" }]}>
            🏆 High Score (local): {highScore}
          </Text>
        )}

        <Pressable
          style={[
            styles.bottomBackButton,
            { borderColor: isDark ? "#FFD700" : "#222" },
          ]}
          onPress={() => setTimeout(() => router.push("/"), 0)}
        >
          <Text
            style={[styles.buttonText, { color: isDark ? "#FFD700" : "#222" }]}
          >
            ⬅ Back to Main Menu
          </Text>
        </Pressable>
      </View>
    );
  }

  // Game screen
  const currentQ = questions[currentIndex];
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
      ]}
    >
      <Pressable
        style={[
          styles.backButton,
          { backgroundColor: isDark ? "#FFA500" : "#FF9800" },
        ]}
        onPress={() => setShowQuitModal(true)}
      >
        <Text style={styles.buttonText}>⬅ Back</Text>
      </Pressable>

      <Text style={[styles.subtitle, { color: isDark ? "#ccc" : "#666" }]}>
        {currentQ.difficulty} - {currentQ.category}
      </Text>
      <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
        {currentQ.question}
      </Text>

      {currentQ.options.map((opt: string, idx: number) => (
        <Pressable
          key={idx}
          style={[
            styles.button,
            { backgroundColor: isDark ? "#444" : "#673AB7" },
          ]}
          onPress={() => handleAnswer(opt)}
        >
          <Text style={styles.buttonText}>{opt}</Text>
        </Pressable>
      ))}

      <Text style={[styles.score, { color: isDark ? "#FF69B4" : "#E91E63" }]}>
        ⭐ Score: {score}
      </Text>
      {highScore !== null && (
        <Text style={[styles.highScore, { color: "#4CAF50" }]}>
          🏆 High Score (local): {highScore}
        </Text>
      )}
      <Text style={[styles.timer, { color: isDark ? "#00BFFF" : "#2196F3" }]}>
        ⏱ Time Left: {timeLeft}s
      </Text>

      {/* Quit Modal */}
      <Modal visible={showQuitModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#333" : "#fff" },
            ]}
          >
            <Text
              style={[
                styles.modalText,
                { color: isDark ? "#FFD700" : "#222" },
              ]}
            >
              Are you sure you want to quit? Your score will not be saved.
            </Text>
            <View style={{ flexDirection: "row", marginTop: 20 }}>
              <Pressable
                style={[
                  styles.button,
                  { flex: 1, marginRight: 5, backgroundColor: "#888" },
                ]}
                onPress={() => setShowQuitModal(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.button,
                  { flex: 1, marginLeft: 5, backgroundColor: "#FF3B30" },
                ]}
                onPress={() => {
                  setShowQuitModal(false);
                  setTimeout(() => {
                    setScreen("menu");
                    setScore(0);
                    setTimeLeft(60);
                    setCurrentIndex(0);
                  }, 0);
                }}
              >
                <Text style={styles.buttonText}>Yes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  subtitle: { fontSize: 16, marginBottom: 10 },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: { fontSize: 16, color: "#fff", fontWeight: "600" },
  score: { marginTop: 10, fontSize: 18, fontWeight: "bold" },
  highScore: { marginTop: 5, fontSize: 18, fontWeight: "bold" },
  timer: { marginTop: 20, fontSize: 18, fontWeight: "bold" },
  leaderboardItem: { fontSize: 18, paddingVertical: 8, borderBottomWidth: 1, borderColor: "#ccc" },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    width: "70%",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 20,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    zIndex: 10,
  },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { width: "80%", padding: 20, borderRadius: 12, alignItems: "center" },
  modalText: { fontSize: 18, textAlign: "center" },
  bottomBackButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
});
