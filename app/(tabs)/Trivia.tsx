import { getApp } from "@react-native-firebase/app";
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../_context/ThemeContext";

export default function Trivia() {
  const { category, difficulty } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);

  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const app = getApp();
        const db = getFirestore(app);

        const q = query(
          collection(db, "questions"),
          where("category", "==", category),
          where("difficulty", "==", difficulty)
        );

        const snapshot = await getDocs(q);
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setQuestions(shuffleArray(list));
      } catch (error) {
        console.error("Error fetching questions:", error);
      } finally {
        setLoading(false);
      }
    };

    if (category && difficulty) {
      fetchQuestions();
    }
  }, [category, difficulty]);

  const handleAnswer = (option: string) => {
    const isCorrect = questions[currentIndex].answer === option;
    if (isCorrect) setScore((prev) => prev + 1);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowScoreModal(true);
    }
  };

  const handleQuitConfirm = () => {
    setShowQuitModal(false);
    router.push("/");
  };

  const handleReturnToMenu = () => {
    setShowScoreModal(false);
    router.push("/");
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <ActivityIndicator size="large" color={isDark ? "#FFD700" : "#FF9800"} />
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setShowQuitModal(true)}
        >
          <Text style={styles.backButtonText}>⬅ Back to Menu</Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
          No questions found for {difficulty} - {category}
        </Text>

        {/* Quit confirmation modal */}
        <Modal
          transparent
          visible={showQuitModal}
          animationType="fade"
          onRequestClose={() => setShowQuitModal(false)}
        >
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
                Are you sure you want to quit and return to the Main Menu?
              </Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#9E9E9E" }]}
                  onPress={() => setShowQuitModal(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#FF5722" }]}
                  onPress={handleQuitConfirm}
                >
                  <Text style={styles.modalButtonText}>Quit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#1E1E2C" : "#fff" },
      ]}
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setShowQuitModal(true)}
      >
        <Text style={styles.backButtonText}>⬅ Back to Menu</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: isDark ? "#FFD700" : "#222" }]}>
        {currentIndex + 1}. {currentQ.question}
      </Text>

      {currentQ.options.map((opt: string, idx: number) => (
        <TouchableOpacity
          key={idx}
          style={[
            styles.button,
            { backgroundColor: isDark ? "#444" : "#FF9800" },
          ]}
          onPress={() => handleAnswer(opt)}
        >
          <Text style={styles.buttonText}>{opt}</Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.progress, { color: isDark ? "#FFD700" : "#222" }]}>
        {currentIndex + 1} / {questions.length}
      </Text>

      {/* Quit confirmation modal */}
      <Modal
        transparent
        visible={showQuitModal}
        animationType="fade"
        onRequestClose={() => setShowQuitModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#333" : "#fff" },
            ]}
          >
            <Text
              style={[styles.modalText, { color: isDark ? "#FFD700" : "#222" }]}
            >
              Are you sure you want to quit and return to the Main Menu?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#9E9E9E" }]}
                onPress={() => setShowQuitModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF5722" }]}
                onPress={handleQuitConfirm}
              >
                <Text style={styles.modalButtonText}>Quit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

        {/* Score result modal */}
  <Modal
    transparent
    visible={showScoreModal}
    animationType="fade"
    onRequestClose={() => setShowScoreModal(false)}
  >
    <View style={styles.modalOverlay}>
      <View
        style={[
          styles.modalContent,
          { backgroundColor: isDark ? "#333" : "#fff" },
        ]}
      >
        {score < 5 ? (
          <>
            <Image
              source={{
                uri:
                "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExZWNwbGFjcTVxaGl1Mnkwd2R3dnp1cnBjamx2M2k3YWthN2l0ZjQzNiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/GCO5WNzFmlc0vjK8cA/giphy.gif",
              }}
              style={styles.gifImage}
              resizeMode="contain"
            />
            <Text
              style={[styles.modalText, { color: isDark ? "#FFD700" : "#222" }]}
            >
              Better luck next time!{"\n"}
              Your Score: {score} / {questions.length}
            </Text>
          </>
        ) : score < 10 ? (
          <>
            <Image
              source={{
                uri:
                "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExbjN4aXV2NWNxZWRvNWpyZHpsZ3JnZjFpejRzdzh2bGFwdjR1YzUwMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/s5wFafpHxqKbIEERl9/giphy.gif",
              }}
              style={styles.gifImage}
              resizeMode="contain"
            />
            <Text
              style={[styles.modalText, { color: isDark ? "#FFD700" : "#222" }]}
            >
              Not bad! 👍{"\n"}
              Your Score: {score} / {questions.length}
            </Text>
          </>
        ) : score === questions.length ? (
          <>
            <Image
              source={{
                uri:
                "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExdTc1bml0cGw1ZzdpeGlleWo5eG50MXBoOTdwMGJzeGI1Y2ltanF0ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/lxxOGaDRk4f7R5TkBd/giphy.gif",
              }}
              style={styles.gifImage}
              resizeMode="contain"
            />
            <Text
              style={[styles.modalText, { color: isDark ? "#FFD700" : "#222" }]}
            >
              🎉 Perfect Score! 🎉{"\n"}
              Your Score: {score} / {questions.length}
            </Text>
          </>
        ) : (
          <>
            <Text
              style={[styles.modalText, { color: isDark ? "#FFD700" : "#222" }]}
            >
              🎉 Great job! 🎉{"\n\n"}Your Score: {score} / {questions.length}
            </Text>
          </>
        )}

        <View style={styles.modalButtons}>
          <TouchableOpacity
            style={[styles.modalButton, { backgroundColor: "#4CAF50" }]}
            onPress={handleReturnToMenu}
          >
            <Text style={styles.modalButtonText}>Back to Menu</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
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
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  progress: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "500",
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
    backgroundColor: "#FF5722",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  modalText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  gifImage: {
    width: 200,
    height: 200,
    marginBottom: 15,
    borderRadius: 10,
  },
});
