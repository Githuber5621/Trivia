import firestore from "@react-native-firebase/firestore";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// College History questions (Hard difficulty)
const historyQuestionsCollege = [
  { question: "Which ancient civilization built the first known system of writing, cuneiform?", options: ["Egyptians", "Sumerians", "Phoenicians", "Babylonians"], answer: "Sumerians", category: "History", difficulty: "College (Hard)" },
  { question: "Who was the Greek historian often called the “Father of History”?", options: ["Herodotus", "Thucydides", "Socrates", "Plutarch"], answer: "Herodotus", category: "History", difficulty: "College (Hard)" },
  { question: "The Punic Wars were fought between Rome and which other power?", options: ["Persia", "Carthage", "Greece", "Gaul"], answer: "Carthage", category: "History", difficulty: "College (Hard)" },
  { question: "What was the capital of the Byzantine Empire?", options: ["Rome", "Athens", "Constantinople", "Alexandria"], answer: "Constantinople", category: "History", difficulty: "College (Hard)" },
  { question: "The Magna Carta, signed in 1215, limited the power of which English king?", options: ["Richard the Lionheart", "King John", "Edward I", "Henry VIII"], answer: "King John", category: "History", difficulty: "College (Hard)" },
  { question: "The Black Death, which devastated Europe in the 14th century, was caused by:", options: ["Smallpox", "Influenza", "Bubonic plague", "Cholera"], answer: "Bubonic plague", category: "History", difficulty: "College (Hard)" },
  { question: "Who was the first European explorer to reach India by sea, sailing around Africa?", options: ["Christopher Columbus", "Ferdinand Magellan", "Vasco da Gama", "Marco Polo"], answer: "Vasco da Gama", category: "History", difficulty: "College (Hard)" },
  { question: "The Protestant Reformation was initiated by Martin Luther in which year?", options: ["1453", "1492", "1517", "1648"], answer: "1517", category: "History", difficulty: "College (Hard)" },
  { question: "Which revolution began in 1789 and led to the execution of King Louis XVI?", options: ["American Revolution", "French Revolution", "Russian Revolution", "Industrial Revolution"], answer: "French Revolution", category: "History", difficulty: "College (Hard)" },
  { question: "Who was the leader of the Bolsheviks during the Russian Revolution of 1917?", options: ["Joseph Stalin", "Vladimir Lenin", "Leon Trotsky", "Nikita Khrushchev"], answer: "Vladimir Lenin", category: "History", difficulty: "College (Hard)" },
  { question: "The Treaty of Versailles, signed in 1919, officially ended which war?", options: ["Napoleonic Wars", "World War I", "World War II", "Crimean War"], answer: "World War I", category: "History", difficulty: "College (Hard)" },
  { question: "The Cold War arms race was primarily between which two countries?", options: ["USA and Germany", "USA and USSR", "USA and China", "USSR and Japan"], answer: "USA and USSR", category: "History", difficulty: "College (Hard)" },
  { question: "The Rwandan genocide occurred in which year?", options: ["1975", "1989", "1994", "2001"], answer: "1994", category: "History", difficulty: "College (Hard)" },
  { question: "Who is known as the “Father of the Philippine Revolution”?", options: ["Andres Bonifacio", "Emilio Aguinaldo", "Jose Rizal", "Apolinario Mabini"], answer: "Andres Bonifacio", category: "History", difficulty: "College (Hard)" },
  { question: "The Cry of Pugad Lawin marked the beginning of the revolution against Spain in what year?", options: ["1872", "1892", "1896", "1898"], answer: "1896", category: "History", difficulty: "College (Hard)" },
  { question: "Who was the first President of the First Philippine Republic?", options: ["Emilio Aguinaldo", "Manuel L. Quezon", "Jose P. Laurel", "Ferdinand Marcos"], answer: "Emilio Aguinaldo", category: "History", difficulty: "College (Hard)" },
  { question: "Which battle in 1944 marked the largest naval battle in history and occurred in the Philippines?", options: ["Battle of Midway", "Battle of Leyte Gulf", "Battle of Manila", "Battle of Corregidor"], answer: "Battle of Leyte Gulf", category: "History", difficulty: "College (Hard)" },
  { question: "The EDSA People Power Revolution of 1986 ended the rule of which president?", options: ["Diosdado Macapagal", "Ferdinand Marcos", "Corazon Aquino", "Gloria Macapagal Arroyo"], answer: "Ferdinand Marcos", category: "History", difficulty: "College (Hard)" },
  { question: "The execution of which three priests in 1872 sparked nationalist movements in the Philippines?", options: ["Burgos, Gomez, and Aquino", "Gomez, Burgos, and Zamora", "Rizal, Bonifacio, and Mabini", "Aguinaldo, Luna, and Del Pilar"], answer: "Gomez, Burgos, and Zamora", category: "History", difficulty: "College (Hard)" },
  { question: "Who became the first female President of the Philippines?", options: ["Gloria Macapagal Arroyo", "Corazon Aquino", "Imelda Marcos", "Leni Robredo"], answer: "Corazon Aquino", category: "History", difficulty: "College (Hard)" },
];

export default function ImportHistoryQuestions() {
  const router = useRouter();

  const handleImport = async () => {
    try {
      const questionsCollection = firestore().collection("questions");
      const batch = firestore().batch();

      for (const q of historyQuestionsCollege) {
        const docRef = questionsCollection.doc();
        batch.set(docRef, q);
      }

      await batch.commit();

      Alert.alert(
        "✅ Success",
        `${historyQuestionsCollege.length} History questions imported into the 'questions' collection!`
      );
    } catch (error) {
      console.error(error);
      Alert.alert("❌ Error", "Failed to import History questions");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📥 Import College History Questions</Text>

      <TouchableOpacity style={styles.button} onPress={handleImport}>
        <Text style={styles.buttonText}>Import to /questions Collection</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#aaa" }]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>⬅ Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginVertical: 10,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
