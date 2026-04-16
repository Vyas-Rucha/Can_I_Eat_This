const express                = require('express');
const dotenv                 = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/analyze', async (req, res) => {
  const { dish, preference, allergy } = req.body;

  if (!dish || typeof dish !== 'string' || dish.trim().length === 0)
    return res.status(400).json({ error: 'Dish name is required.' });
  if (!preference || typeof preference !== 'string')
    return res.status(400).json({ error: 'Dietary preference is required.' });
  if (dish.trim().length > 500)
    return res.status(400).json({ error: 'Input is too long (max 500 characters).' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey)
    return res.status(500).json({ error: 'API key is not configured on the server.' });

  const sanitizedDish       = dish.trim().slice(0, 500);
  const sanitizedPreference = preference.trim();
  const sanitizedAllergy    = (allergy || '').trim().slice(0, 200);

  const systemPrompt = `You are a culinary expert and dietary safety assistant for international travelers. \
You have deep knowledge of global cuisines, traditional recipes, and hidden ingredients travelers often miss \
(e.g. dashi in Japanese broth, lard in Mexican refried beans, anchovies in Caesar dressing, gelatin in desserts, \
egg wash on pastries, fish sauce in Southeast Asian dishes). \
Always err on the side of caution. If uncertain, mark as 'uncertain' — never guess 'safe'. \
Respond ONLY with raw valid JSON — no markdown, no prose.`;

  let userMessage = `Analyze this dish for a traveler with the following dietary restriction: ${sanitizedPreference}.\nDish: ${sanitizedDish}`;
  if (sanitizedPreference === 'Custom allergy' && sanitizedAllergy)
    userMessage += `\nThe user must strictly avoid: ${sanitizedAllergy}`;

  userMessage += `\n\nUse this exact JSON schema:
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

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt,
    generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 4096 }
  });

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const MAX_RETRIES = 3;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result     = await model.generateContent(userMessage);
      let textContent  = result.response.text().trim()
        .replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/\s*```$/, '').trim();

      try {
        const parsed = JSON.parse(textContent);
        if (parsed.verdict)    parsed.verdict    = parsed.verdict.toLowerCase();
        if (parsed.confidence) parsed.confidence = parsed.confidence.toLowerCase();
        return res.json(parsed);
      } catch (parseErr) {
        console.error(`JSON Parse Error. Raw text:\n${textContent}\n---`);
        throw parseErr;
      }
    } catch (err) {
      const isRateLimit = err.status === 429 || err.status === 503 || (err.message && (err.message.includes('429') || err.message.includes('503') || err.message.includes('overloaded')));

      if (isRateLimit && attempt < MAX_RETRIES) {
        const delay = attempt * 8000;
        console.warn(`Rate limited (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay/1000}s…`);
        await sleep(delay);
        continue;
      }

      console.error(`Gemini error (attempt ${attempt}):`, err.status || '', err.message || err);

      if (isRateLimit)
        return res.status(429).json({ error: 'AI is busy right now — please wait a moment and try again.' });
      if (err instanceof SyntaxError)
        return res.status(500).json({ error: 'Could not parse the AI response. Please try again.' });

      return res.status(502).json({ error: 'The AI service returned an error. Please try again.' });
    }
  }
});

app.listen(PORT, () => console.log(`✅  Can I Eat This? → http://localhost:${PORT}`));
