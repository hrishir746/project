const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

admin.initializeApp();

// Access the API key from environment configuration or secrets
// To set this: firebase functions:secrets:set GOOGLE_AI_API_KEY=YOUR_KEY
const GOOGLE_AI_API_KEY = process.env.GOOGLE_AI_API_KEY;

exports.generateInsights = functions.https.onCall(async (data, context) => {
  // Security Check: Ensure user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const quizData = data.quizData;
  if (!quizData) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with quizData."
    );
  }

  const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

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
  "summary": "...",
  "advice": "...",
  "nextSteps": [...],
  "resources": [...],
  "milestones": [...]
}

Be specific, encouraging, and practical.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Attempt to extract JSON
    let jsonText = text;
    if (text.includes("```json")) {
      jsonText = text.split("```json")[1].split("```")[0].trim();
    } else if (text.includes("```")) {
      jsonText = text.split("```")[1].split("```")[0].trim();
    }

    return JSON.parse(jsonText);
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new functions.https.HttpsError("internal", "Failed to generate AI insights.");
  }
});

exports.chat = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { message, history, quizData, insights } = data;

  const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const systemContext = `You are a helpful academic assistant.
  Goal: ${quizData.mainGoal}
  Timeline: ${quizData.timeline}
  Summary: ${insights.summary}`;

  const chat = model.startChat({
    history: [
      { role: "user", parts: [{ text: `System Context: ${systemContext}` }] },
      { role: "model", parts: [{ text: "Understood. How can I help with your plan?" }] },
      ...history.map(m => ({ role: m.role, parts: [{ text: m.parts }] }))
    ],
  });

  try {
    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Chat Error:", error);
    throw new functions.https.HttpsError("internal", "Failed to get AI chat response.");
  }
});
