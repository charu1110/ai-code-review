require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function testKey() {
    try {
        console.log("🔑 Testing Key:", process.env.GEMINI_API_KEY ? "Loaded" : "Missing!");
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: 'Say hello in 2 words!'
        });
        console.log("🎉 SUCCESS! Gemini Response:", response.text);
    } catch (error) {
        console.error("❌ Key Test Error:", error.message);
    }
}

testKey();