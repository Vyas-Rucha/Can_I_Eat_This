require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  systemInstruction: `You are a culinary expert and dietary safety assistant for international travelers. You have deep knowledge of global cuisines, traditional recipes, and hidden ingredients travelers often miss (e.g. dashi in Japanese broth, lard in Mexican refried beans, anchovies in Caesar dressing, gelatin in desserts, egg wash on pastries, fish sauce in Southeast Asian dishes). Always err on the side of caution. If uncertain, mark as 'uncertain' — never guess 'safe'. Respond ONLY with raw valid JSON — no markdown, no prose.`,
  generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 1024 }
});

const userMessage = `Analyze this dish for a traveler with the following dietary restriction: Vegetarian.
Dish: Pizza

Use this exact JSON schema:
{
  "dish_name_english": "string",
  "dish_name_original": "string (native name, or same as English)",
  "cuisine": "string",
  "description": "string (1-2 sentences)",
  "verdict": "safe" | "unsafe" | "uncertain",
  "confidence": "high" | "medium" | "low",
  "reason": "string",
  "ingredients": [{ "name": "string", "status": "safe"|"unsafe"|"uncertain", "note": "string (optional)" }],
  "traveler_tip": "string",
  "ask_waiter": "string"
}`;

model.generateContent(userMessage).then(r => {
  require('fs').writeFileSync('gemini_output.json', r.response.text());
  console.log('Saved to gemini_output.json');
}).catch(console.error);
