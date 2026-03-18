import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { 
  Target, 
  Brain, 
  CheckCircle, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  RefreshCw, 
  Download,
  Sparkles,
  Lightbulb,
  Trophy,
  ArrowRight
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { generateAIInsights, type QuizData, type AIInsights } from "../utils/ai";
import { ChatBot } from "../components/ChatBot";
import { auth } from "../utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { saveQuizResult, getUserResult } from "../utils/firebaseData";

export default function Results() {
  const navigate = useNavigate();
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const handleExport = () => {
    window.print();
  };

  const handleRefine = () => {
    // Scroll to the chatbot or open it if it was a component but it's fixed bottom
    // We can just open the chatbot programmatically if we expose a ref or similar
    // For now, let's just show a toast or scroll to bottom
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const data = localStorage.getItem("quizData");
    
    const fetchInsights = async (pData?: QuizData) => {
      try {
        setLoading(true);
        // 1. First check if user already has results saved in Firebase
        if (userId) {
          const savedResult = await getUserResult(userId);
          if (savedResult) {
            setInsights(savedResult.insights);
            if (!pData) {
              setQuizData(savedResult.quizData);
            }
            setLoading(false);
            return;
          }
        }

        // 2. If no Firebase results but we have local data, generate new ones
        if (pData) {
          const aiInsights = await generateAIInsights(pData);
          setInsights(aiInsights);
          
          // 3. Save to Firebase if user is logged in
          if (userId) {
            await saveQuizResult(userId, pData, aiInsights);
          }
          setLoading(false);
        } else if (!userId) {
          // No user and no data
          navigate("/quiz");
        }
      } catch (err) {
        console.error("Error generating/fetching insights:", err);
        setError("Failed to generate AI insights. Please try again.");
        setLoading(false);
      }
    };

    if (data) {
      const parsedData = JSON.parse(data);
      setQuizData(parsedData);
      fetchInsights(parsedData);
    } else {
      // If no local data, we still try to fetch from Firebase before giving up
      fetchInsights();
    }
  }, [navigate, userId]);


  if (loading || !insights) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          {error ? (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">⚠️</span>
              </div>
              <h2 className="text-2xl mb-2 text-red-400">{error}</h2>
              <Button
                onClick={() => navigate("/quiz")}
                className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600"
              >
                Try Again
              </Button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h2 className="text-2xl mb-2">Analyzing Your Responses...</h2>
              <p className="text-gray-400">Our AI is generating your personalized plan</p>
            </>
          )}
        </motion.div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-4xl mb-2">Your Personalized Plan</h1>
              <p className="text-gray-400">AI-generated guidance based on your responses</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/quiz?retake=true")}
                variant="outline"
                className="border-white/20 bg-white/5 hover:bg-white/10"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Retake Quiz
              </Button>
              <Button
                onClick={handleExport}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 no-print"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Plan
              </Button>

            </div>
          </div>

          <motion.div
            className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4 flex items-center gap-3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <CheckCircle className="h-6 w-6 text-green-400 flex-shrink-0" />
            <p className="text-green-100">
              <strong>Analysis Complete!</strong> Your personalized roadmap is ready below.
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Goals Summary */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold">Your Goals Summary</h2>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-4">
                <p className="text-lg text-white leading-relaxed">{insights.summary}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="text-sm text-[#F5F5DC]/80 mb-1">Primary Goal</div>
                  <div className="text-lg text-white">{quizData?.mainGoal || "Not specified"}</div>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="text-sm text-[#F5F5DC]/80 mb-1">Timeline</div>
                  <div className="text-lg text-white">{quizData?.timeline || "Not specified"}</div>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="text-sm text-[#F5F5DC]/80 mb-1">Weekly Commitment</div>
                  <div className="text-lg text-white">{quizData?.timeCommitment || "Not specified"}</div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* AI Advice */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm border-purple-500/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold">AI Advice</h2>
              </div>

              <div className="flex items-start gap-4">
                <Sparkles className="h-6 w-6 text-purple-400 flex-shrink-0 mt-1" />
                <p className="text-lg text-white leading-relaxed">{insights.advice}</p>
              </div>

              {quizData?.challenges && (
                <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-1" />
                    <div>
                      <div className="text-sm text-[#F5F5DC]/80 mb-1">Addressing Your Challenges</div>
                      <p className="text-white">
                        You mentioned: "{quizData.challenges}". Remember that challenges are opportunities for growth. Break them down into smaller, manageable steps and tackle them one at a time.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Recommended Actions */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold">Next Steps Roadmap</h2>
              </div>

              <div className="space-y-4">
                {insights.nextSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative"
                  >
                    <div className="flex items-start gap-4 p-6 bg-white/5 border border-white/10 rounded-xl hover:border-purple-500/50 hover:bg-white/10 transition-all group">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0 text-xl">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                          <h3 className="text-xl font-bold">{step.title}</h3>
                          <div className="flex items-center gap-3 text-sm">
                            <span className={`px-3 py-1 rounded-full ${
                              step.priority === "High" 
                                ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                            }`}>
                              {step.priority} Priority
                            </span>
                            <span className="text-[#F5F5DC]/80 flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {step.duration}
                            </span>
                          </div>
                        </div>
                        <p className="text-white">{step.description}</p>
                      </div>
                    </div>
                    {index < insights.nextSteps.length - 1 && (
                      <div className="w-0.5 h-4 bg-gradient-to-b from-purple-500 to-transparent ml-6 my-1" />
                    )}
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Suggested Resources */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-3xl">Recommended Resources</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {insights.resources.map((resource, index) => (
                  <div key={index} className="space-y-3">
                    <h3 className="text-xl text-purple-300">{resource.category}</h3>
                    <ul className="space-y-2">
                      {resource.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-300">
                          <ArrowRight className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Milestones Timeline */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-3xl">Success Milestones</h2>
              </div>

              <div className="space-y-4">
                {insights.milestones.map((milestone, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-purple-300">{milestone.month}</span>
                        <span className="text-gray-400 mx-2">•</span>
                        <span>{milestone.goal}</span>
                      </div>
                      <span className="text-gray-400">{milestone.progress}%</span>
                    </div>
                    <Progress value={milestone.progress} className="h-2" />
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-purple-500/20 rounded-lg">
                <p className="text-gray-300 text-sm">
                  💡 <strong>Pro Tip:</strong> Track your progress regularly and update these milestones as you advance. Celebrating small wins keeps you motivated!
                </p>
              </div>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              className="flex-1 py-6 text-lg border-white/20 bg-white/5 hover:bg-white/10"
            >
              Back to Home
            </Button>
            <Button
              onClick={handleRefine}
              className="flex-1 py-6 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Refine My Plan
              <Sparkles className="ml-2 h-5 w-5" />
            </Button>

          </motion.div>
        </motion.div>
      </div>

      {quizData && insights && <ChatBot quizData={quizData} insights={insights} />}
    </div>
  );
}