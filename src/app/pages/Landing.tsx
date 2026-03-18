import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Target, Brain, Map, Sparkles, CheckCircle, BookOpen, Rocket, TrendingUp, LayoutDashboard } from "lucide-react";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useEffect, useState } from "react";
import { auth } from "../utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { getUserResult } from "../utils/firebaseData";

export default function Landing() {
  const navigate = useNavigate();
  const [hasSavedPlan, setHasSavedPlan] = useState(false);

  useEffect(() => {
    // Check localStorage to set state
    const localData = localStorage.getItem("quizData");
    if (localData) {
      setHasSavedPlan(true);
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const result = await getUserResult(user.uid);
        if (result) {
          setHasSavedPlan(true);
        }
      }
    });
    return () => unsubscribe();
  }, []);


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
      transition: { duration: 0.6 },

    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-20">
        <AnimatedBackground />
        
        <motion.div
          className="relative z-10 max-w-6xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm border border-white/20">
              AI-Powered Goal Planning
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400"
          >
            Turn Your Goals Into a Plan
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl text-[#F5F5DC] mb-8 max-w-3xl mx-auto"
          >
            Answer a few simple questions and receive personalized AI-powered guidance to clarify your academic, career, and personal goals.
          </motion.p>


          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              onClick={() => {
                if (hasSavedPlan) {
                  // If retaking, we should probably clear local state or pass a flag
                  navigate("/quiz?retake=true");
                } else {
                  navigate("/quiz");
                }
              }}
              className="px-8 py-6 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-lg shadow-purple-500/50"
            >
              {hasSavedPlan ? "Retake Goal Quiz" : "Start Your Goal Quiz"}
              <Sparkles className="ml-2 h-5 w-5" />
            </Button>

            {hasSavedPlan ? (
              <Button
                variant="outline"
                className="px-8 py-6 text-lg border-2 border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-sm rounded-xl"
                onClick={() => navigate("/results")}
              >
                View My Saved Plan
                <LayoutDashboard className="ml-2 h-5 w-5 text-purple-400" />
              </Button>
            ) : (
              <Button
                variant="outline"
                className="px-8 py-6 text-lg border-2 border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-sm rounded-xl"
                onClick={() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Learn More
              </Button>
            )}
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="relative max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm z-10" />
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1759922378187-11a435837df8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcGxhbm5pbmclMjBmdXR1cmUlMjBnb2Fsc3xlbnwxfHx8fDE3NzM2OTE0MzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Student planning their future"
              className="w-full h-auto"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl mb-4 font-bold">How It Works</h2>
            <p className="text-xl text-[#F5F5DC]/80">Three simple steps to clarity</p>

          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                step: "01",
                title: "Answer a Short Quiz",
                description: "Tell us about your interests, goals, and challenges in just 5-8 questions.",
                color: "from-blue-500 to-cyan-500",
              },
              {
                icon: Brain,
                step: "02",
                title: "AI Analyzes Your Goals",
                description: "Our AI processes your responses to understand your unique situation and aspirations.",
                color: "from-purple-500 to-pink-500",
              },
              {
                icon: Map,
                step: "03",
                title: "Get Your Action Plan",
                description: "Receive personalized guidance, next steps, and resources tailored to your journey.",
                color: "from-pink-500 to-rose-500",
              },
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="relative p-8 bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all group overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  
                  <div className="relative">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6`}>
                      <step.icon className="h-8 w-8 text-white" />
                    </div>
                    
                    <div className="text-sm text-[#F5F5DC]/70 mb-2">Step {step.step}</div>
                    <h3 className="text-2xl mb-3 font-semibold">{step.title}</h3>
                    <p className="text-[#F5F5DC]/80">{step.description}</p>

                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why It Helps Section */}
      <section className="py-20 px-4 bg-black/20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl mb-4 font-bold">Why It Helps</h2>
            <p className="text-xl text-[#F5F5DC]/80">Benefits designed for student success</p>

          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: "Clarify Your Direction",
                description: "Gain crystal-clear understanding of what you want to achieve.",
              },
              {
                icon: Sparkles,
                title: "Discover Opportunities",
                description: "Uncover paths and possibilities you might not have considered.",
              },
              {
                icon: Map,
                title: "Build a Roadmap",
                description: "Get step-by-step guidance on how to reach your goals.",
              },
              {
                icon: Rocket,
                title: "Stay Motivated",
                description: "Track progress and maintain momentum with actionable plans.",
              },
            ].map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20 transition-all h-full">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl mb-2 font-semibold">{benefit.title}</h3>
                  <p className="text-[#F5F5DC]/80 text-sm">{benefit.description}</p>

                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Preview of AI Advice Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl mb-4 font-bold text-white">AI-Powered Insights</h2>
            <p className="text-xl text-[#F5F5DC]/80">See what personalized guidance looks like</p>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="p-8 md:p-12 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border-white/20">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl mb-4 flex items-center gap-2">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                    Your Goals Summary
                  </h3>
                  <div className="space-y-3 mb-6">
                    <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                      <div className="text-sm text-[#F5F5DC]">Primary Goal</div>
                      <div className="text-white font-medium">Improve in Computer Science</div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                      <div className="text-sm text-[#F5F5DC]">Timeline</div>
                      <div className="text-white font-medium">6-12 months</div>
                    </div>

                  </div>

                  <h3 className="text-2xl mb-4 flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-blue-400" />
                    Recommended Resources
                  </h3>
                  <ul className="space-y-2">
                    {["Free online coding courses", "Computer Science communities", "Project-based learning platforms"].map((resource, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2" />
                        <span className="text-white">{resource}</span>
                      </li>
                    ))}
                  </ul>

                </div>

                <div>
                  <h3 className="text-2xl mb-4 flex items-center gap-2">
                    <Brain className="h-6 w-6 text-purple-400" />
                    AI Advice
                  </h3>
                  <p className="text-[#F5F5DC] mb-6 leading-relaxed">
                    Based on your interest in Computer Science and your available time, I recommend starting with foundational programming concepts. Focus on one language first (Python is great for beginners), then build small projects to reinforce learning.
                  </p>


                  <h3 className="text-2xl mb-4 flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-pink-400" />
                    Next Steps Roadmap
                  </h3>
                  <div className="space-y-3">
                    {[
                      { week: "Week 1-2", task: "Complete intro to programming course" },
                      { week: "Week 3-4", task: "Build your first project" },
                      { week: "Week 5-8", task: "Join coding community & collaborate" },
                    ].map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 text-sm">
                          {i + 1}
                        </div>
                        <div>
                          <div className="text-sm text-purple-300">{step.week}</div>
                          <div className="text-gray-200">{step.task}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-5xl mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of students who have clarified their goals and built actionable plans.
          </p>
          <Button
            onClick={() => navigate("/quiz")}
            className="px-10 py-7 text-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-2xl shadow-purple-500/50"
          >
            Start Your Goal Quiz Now
            <Sparkles className="ml-2 h-6 w-6" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center text-[#F5F5DC]/60 text-sm">
          <p>© 2026 Goal Planner AI. Empowering students to achieve their dreams.</p>
        </div>
      </footer>

    </div>
  );
}
