const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const key = process.env.GEMINI_API_KEY;
console.log('Key found:', key ? `${key.substring(0, 10)}... (length: ${key.length})` : 'MISSING');

const genAI = new GoogleGenerativeAI(key);
const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: { responseMimeType: 'application/json' }
});

model.generateContent('Say hi in JSON format: {"message":"hi"}')
  .then(r => console.log('✅ SUCCESS:', r.response.text()))
  .catch(e => console.error('❌ ERROR:', e.status, e.message));
