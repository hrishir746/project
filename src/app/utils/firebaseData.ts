import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  setDoc,
  serverTimestamp,
  getDoc
} from "firebase/firestore";
import { db } from "./firebase";
import { QuizData, AIInsights } from "./ai";

const RESULTS_COLLECTION = "quiz_results";

export interface UserResult {
  userId: string;
  quizData: QuizData;
  insights: AIInsights;
  createdAt: any;
  updatedAt: any;
}

/**
 * Saves quiz results to Firestore for a specific user.
 */
export async function saveQuizResult(userId: string, quizData: QuizData, insights: AIInsights) {
  try {
    const docRef = doc(db, RESULTS_COLLECTION, userId);
    await setDoc(docRef, {
      userId,
      quizData,
      insights,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(), // setDoc with merge or check if exists would be better for real apps
    }, { merge: true });
    
    return true;
  } catch (error) {
    console.error("Error saving result to Firebase:", error);
    return false;
  }
}

/**
 * Retrieves the latest quiz result for a user.
 */
export async function getUserResult(userId: string): Promise<UserResult | null> {
  try {
    const docRef = doc(db, RESULTS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as UserResult;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user result from Firebase:", error);
    return null;
  }
}
