import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useLocation } from "react-router";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Progress } from "../components/ui/progress";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { getUserResult } from "../utils/firebaseData";

interface QuizData {
  grade: string;
  interests: string[];
  mainGoal: string;
  challenges: string;
  timeCommitment: string;
  specificField: string;
  motivation: string;
  timeline: string;
}

const questions = [
  {
    id: "grade",
    question: "What is your current grade level or educational stage?",
    type: "multiple",
    options: ["Middle School", "High School", "Undergraduate", "Graduate", "Professional Learner", "Other"],
  },
  {
    id: "interests",
    question: "Which areas of study or industries excite you the most?",
    type: "multiple-select",
    options: ["Computer Science", "Medical & Health", "Business & Finance", "Arts & Design", "Social Sciences", "Physical Sciences", "Humanities", "Law"],
  },
  {
    id: "specificField",
    question: "Within those areas, is there a specific field you're targeting? (e.g., AI, Cardiology, FinTech)",
    type: "text",
    placeholder: "Enter specific field...",
  },
  {
    id: "mainGoal",
    question: "What is your primary objective for the next 6-12 months?",
    type: "textarea",
    placeholder: "Describe your main goal...",
  },
  {
    id: "challenges",
    question: "What are the biggest challenges or obstacles currently standing in your way?",
    type: "textarea",
    placeholder: "e.g., Lack of resources, time management, technical skills...",
  },
  {
    id: "timeCommitment",
    question: "How many hours per week can you realistically dedicate to this goal?",
    type: "multiple",
    options: ["1-5 hours", "5-10 hours", "10-20 hours", "20-40 hours", "40+ hours"],
  },
  {
    id: "motivation",
    question: "What is your primary source of motivation for achieving this goal?",
    type: "multiple",
    options: ["Career Advancement", "Personal Passion", "Academic Success", "Financial Independence", "Impact on Others"],
  },
  {
    id: "timeline",
    question: "What is your desired timeline to achieve significant results?",
    type: "multiple",
    options: ["3 months", "6 months", "1 year", "2 years", "Indefinite"],
  }
];


export default function Quiz() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [quizData, setQuizData] = useState<Partial<QuizData>>({});
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const location = useLocation();
  const isRetake = useMemo(() => new URLSearchParams(location.search).get("retake") === "true", [location.search]);

  useEffect(() => {
    // Ensure user is signed in to Firebase
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsSigningIn(true);
        signInAnonymously(auth)
          .catch((error) => console.error("Firebase auth error:", error))
          .finally(() => setIsSigningIn(false));
      }
    });
    return () => unsubscribe();
  }, []);


  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];

  const handleNext = () => {
    // Save current answer
    if (currentQ.type === "multiple-select") {
      setQuizData({ ...quizData, [currentQ.id]: selectedOptions });
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOptions([]);
    } else {
      // Quiz complete, save data and navigate to results
      const finalData = currentQ.type === "multiple-select" 
        ? { ...quizData, [currentQ.id]: selectedOptions }
        : quizData;
      localStorage.setItem("quizData", JSON.stringify(finalData));
      navigate("/results");
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedOptions([]);
    }
  };

  const handleMultipleChoice = (option: string) => {
    setQuizData({ ...quizData, [currentQ.id]: option });
  };

  const handleMultipleSelect = (option: string) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter((o) => o !== option));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  const handleTextInput = (value: string) => {
    setQuizData({ ...quizData, [currentQ.id]: value });
  };

  const canProceed = () => {
    const currentValue = quizData[currentQ.id as keyof QuizData];
    if (currentQ.type === "multiple-select") {
      return selectedOptions.length > 0;
    }
    return currentValue && currentValue.toString().trim() !== "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-[#F5F5DC]/80 hover:text-white"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>


          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Goal Discovery Quiz</h1>
              <p className="text-[#F5F5DC]/90">Question {currentQuestion + 1} of {questions.length}</p>

            </div>
            <div className="text-right">
              <div className="text-2xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {Math.round(progress)}%
              </div>
            </div>
          </div>

          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-8 md:p-12 bg-white/5 backdrop-blur-sm border-white/10 mb-8">
              {!currentQ ? (
                <div className="text-center py-12">
                  <h2 className="text-2xl mb-4">Quiz data is missing</h2>
                  <Button onClick={() => navigate("/")}>Return Home</Button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl md:text-3xl mb-8 font-semibold text-white">{currentQ.question}</h2>



              {/* Multiple Choice */}
              {currentQ.type === "multiple" && (
                <div className="space-y-3">
                  {currentQ.options?.map((option) => (
                    <motion.button
                      key={option}
                      onClick={() => handleMultipleChoice(option)}
                      className={`w-full p-4 rounded-xl text-left transition-all border-2 ${
                        quizData[currentQ.id as keyof QuizData] === option
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 border-purple-500 shadow-lg shadow-purple-500/50 text-white"
                          : "bg-white/5 border-white/20 hover:border-purple-500/50 hover:bg-white/10 text-[#F5F5DC]"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {option}
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Multiple Select */}
              {currentQ.type === "multiple-select" && (
                <div className="space-y-3">
                  {currentQ.options?.map((option) => (
                    <motion.button
                      key={option}
                      onClick={() => handleMultipleSelect(option)}
                      className={`w-full p-4 rounded-xl text-left transition-all border-2 ${
                        selectedOptions.includes(option)
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 border-purple-500 shadow-lg shadow-purple-500/50"
                          : "bg-white/5 border-white/10 hover:border-purple-500/50 hover:bg-white/10"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${
                          selectedOptions.includes(option) ? "bg-white border-white" : "border-white/50"
                        }`}>
                          {selectedOptions.includes(option) && (
                            <div className="w-2 h-2 bg-purple-600 rounded" />
                          )}
                        </div>
                        {option}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Text Input */}
              {currentQ.type === "text" && (
                <Input
                  placeholder={currentQ.placeholder}
                  value={(quizData[currentQ.id as keyof QuizData] as string) || ""}
                  onChange={(e) => handleTextInput(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 h-14 text-lg"
                />
              )}

              {/* Textarea */}
              {currentQ.type === "textarea" && (
                <Textarea
                  placeholder={currentQ.placeholder}
                  value={(quizData[currentQ.id as keyof QuizData] as string) || ""}
                  onChange={(e) => handleTextInput(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 min-h-32 text-lg"
                />
              )}
            </>
          )}
        </Card>


          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center">
          <Button
            onClick={handleBack}
            disabled={currentQuestion === 0}
            variant="outline"
            className="border-white/20 bg-white/5 hover:bg-white/10 disabled:opacity-50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 px-8"
          >
            {currentQuestion === questions.length - 1 ? (
              <>
                See Results
                <Sparkles className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}