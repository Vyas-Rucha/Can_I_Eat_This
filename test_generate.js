require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model:'gemini-2.5-flash',
  systemInstruction:'Respond ONLY with raw valid JSON.',
  generationConfig: { responseMimeType: 'application/json' }
});
model.generateContent('Use this exact JSON schema: { \"dish_name_english\": \"string\" }\nDish: Pizza').then(r => console.log(r.response.text())).catch(console.error);
