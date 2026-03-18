import { GoogleGenerativeAI } from "@google/generative-ai";
import { GOOGLE_AI_API_KEY } from "../config/api";

const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);



export interface QuizData {
  grade?: string;
  interests?: string[];
  mainGoal?: string;
  challenges?: string;
  timeCommitment?: string;
  specificField?: string;
  motivation?: string;
  timeline?: string;
}

export interface AIInsights {
  summary: string;
  advice: string;
  nextSteps: Array<{
    title: string;
    description: string;
    duration: string;
    priority: string;
  }>;
  resources: Array<{
    category: string;
    items: string[];
  }>;
  milestones: Array<{
    month: string;
    goal: string;
    progress: number;
  }>;
}

export async function generateAIInsights(quizData: QuizData): Promise<AIInsights> {
  const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });





  const prompt = `You are a world-class, professional educational advisor and life coach. Your task is to help a student clarify their goals and create a rigorous, actionable plan.

CRITICAL: Your response MUST be professionally written, using flawless grammar, sophisticated vocabulary, and a formal yet encouraging tone. Avoid any informalities or slang.

Here is the student's information:
- Grade: ${quizData.grade || "Not specified"}
- Interests: ${Array.isArray(quizData.interests) ? quizData.interests.join(", ") : "Not specified"}
- Main Goal: ${quizData.mainGoal || "Not specified"}
- Challenges: ${quizData.challenges || "Not specified"}
- Time Commitment: ${quizData.timeCommitment || "Not specified"}
- Specific Field: ${quizData.specificField || "Not specified"}
- Motivation: ${quizData.motivation || "Not specified"}
- Timeline: ${quizData.timeline || "Not specified"}

Please provide a comprehensive, personalized response in JSON format (NO MARKDOWN BLOCKS, JUST RAW JSON) with the following structure:
{
  "summary": "Professional summary of goals and situation.",
  "advice": "Concise personalized advice (MAXIMUM 80-100 words, 1-2 short paragraphs) in a highly professional tone.",
  "nextSteps": [
    {
      "title": "Step title",
      "description": "Detailed description with flawless grammar.",
      "duration": "Time frame",
      "priority": "High or Medium"
    }
  ],
  "resources": [
    {
      "category": "Category name",
      "items": ["resource 1", "resource 2"]
    }
  ],
  "milestones": [
    {
      "month": "Month X",
      "goal": "Specific goal",
      "progress": 0
    }
  ]
}

Be specific, encouraging, and practical.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let jsonText = text;
    if (text.includes("```json")) {
      jsonText = text.split("```json")[1].split("```")[0].trim();
    } else if (text.includes("```")) {
      jsonText = text.split("```")[1].split("```")[0].trim();
    }
    
    try {
      return JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse AI JSON:", text);
      throw parseError;
    }
  } catch (error) {
    console.error("Error generating AI insights:", error);
    return generateFallbackInsights(quizData);
  }
}

export async function chatWithAI(
  message: string, 
  history: { role: 'user' | 'model', parts: string }[], 
  quizData: QuizData, 
  insights: AIInsights
): Promise<string> {
  // Validate API Key
  if (!GOOGLE_AI_API_KEY || GOOGLE_AI_API_KEY.length < 10) {
    console.error("AI API Key is missing or invalid.");
    return "The AI Advisor is currently offline because the API key is not configured correctly. Please check your environment variables.";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });


    const contextPrefix = `[CONTEXT: Goal="${quizData.mainGoal}", Stage="${quizData.grade}", Interests="${Array.isArray(quizData.interests) ? quizData.interests.join(",") : "none"}"]`;

    
    // Gemini requires history to be:
    // 1. Starts with USER (or no history)
    // 2. Alternates USER/MODEL
    // 3. Current message must be USER (implicitly via sendMessage)
    
    const formattedHistory: any[] = [];
    
    // If we have history, let's process it carefully
    // We'll only take the last 6 messages to keep it clean and avoid issues
    const recentHistory = history.slice(-6);
    
    recentHistory.forEach((msg) => {
      // SDK role check: model/user
      const role = msg.role === 'model' ? 'model' : 'user';
      
      if (formattedHistory.length === 0) {
        // First message in history MUST be a user message for many SDK versions
        if (role === 'user') {
          formattedHistory.push({ role, parts: [{ text: msg.parts }] });
        }
      } else if (role !== formattedHistory[formattedHistory.length - 1].role) {
        // Alternate only
        formattedHistory.push({ role, parts: [{ text: msg.parts }] });
      }
    });

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: 500, // Increased to prevent truncation
        temperature: 0.7,
      }
    });


    // Add context to the first prompt only if no history
    const finalPrompt = formattedHistory.length === 0 
      ? `${contextPrefix}\n\nNote: Please keep your response concise (under 60-80 words).\n\nUser Question: ${message}`
      : message;


    const result = await chat.sendMessage(finalPrompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("AI Chat Error Details:", error);
    
    // Extract a more useful error message for the user
    const errorMsg = error?.message || "Unknown error";
    
    if (errorMsg.includes("API_KEY_INVALID")) {
      return "Error: The Google AI API key is invalid. Please verify your credentials.";
    }
    if (errorMsg.includes("QUOTA_EXCEEDED")) {
      return "Error: AI Quota exceeded. Please try again in a few minutes.";
    }
    return "I'm having a connection issue with the AI service. Please try again in a moment.";
  }
}







function generateFallbackInsights(quizData: QuizData): AIInsights {
  const interests = Array.isArray(quizData.interests) 
    ? quizData.interests.join(", ") 
    : "various fields";
  
  const field = quizData.specificField || "your chosen field";
  const timeCommitment = quizData.timeCommitment || "dedicated time";
  
  return {
    summary: `Based on your responses, you're a ${quizData.grade || "student"} with a strong interest in ${interests}. Your primary focus is on ${quizData.mainGoal || "achieving your goals"}.`,
    advice: `Given your ${timeCommitment} availability per week and interest in ${field}, I recommend taking a structured approach. Start with foundational learning through online courses or workshops, then apply your knowledge through hands-on projects. This combination will help you build both theoretical understanding and practical skills. Remember to stay consistent and celebrate small wins along the way.`,
    nextSteps: [
      {
        title: "Research & Foundation",
        description: `Explore introductory resources in ${field}. Take free online courses to build foundational knowledge.`,
        duration: "Week 1-2",
        priority: "High",
      },
      {
        title: "Skill Building",
        description: "Practice core skills through small projects or exercises. Focus on one concept at a time.",
        duration: "Week 3-4",
        priority: "High",
      },
      {
        title: "Apply Knowledge",
        description: "Start a meaningful project that aligns with your goal. This could be a portfolio piece or practical application.",
        duration: "Week 5-8",
        priority: "Medium",
      },
      {
        title: "Community Engagement",
        description: "Join relevant communities, forums, or study groups. Connect with mentors or peers in your field.",
        duration: "Ongoing",
        priority: "Medium",
      },
    ],
    resources: [
      {
        category: "Online Learning",
        items: [
          "Coursera, edX, or Khan Academy for structured courses",
          "YouTube channels specific to your field",
          "MOOCs from top universities",
        ],
      },
      {
        category: "Community & Support",
        items: [
          "Reddit communities related to your interests",
          "Discord servers for students and learners",
          "Local meetups or study groups",
        ],
      },
      {
        category: "Tools & Platforms",
        items: [
          "GitHub for project collaboration (if tech-related)",
          "Notion or Obsidian for knowledge management",
          "Time-tracking apps to monitor progress",
        ],
      },
    ],
    milestones: [
      { month: "Month 1", goal: "Complete foundational learning", progress: 0 },
      { month: "Month 2", goal: "Build first project", progress: 0 },
      { month: "Month 3", goal: "Join community & network", progress: 0 },
      { month: "Month 4-6", goal: "Achieve primary goal milestone", progress: 0 },
    ],
  };
}