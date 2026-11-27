require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function generateCodeReview(codeSnippet, language = 'javascript') {
    try {
        if (!process.env.GROQ_API_KEY) {
            throw new Error("GROQ_API_KEY is missing in server/.env file!");
        }

        const prompt = `You are a Lead Software Engineer performing a strict code review. 
Analyze the following ${language} code for bugs, logic errors, performance bottlenecks, and bad practices:

\`\`\`${language}
${codeSnippet}
\`\`\`

Return ONLY a raw valid JSON object with no markdown formatting or extra text outside JSON:
{
  "summary": "Comprehensive overview of code quality and issues found.",
  "bugs": [
    {
      "line": 1,
      "severity": "Critical",
      "issue": "Clear explanation of what is wrong.",
      "fix": "Exact refactored code fix."
    }
  ]
}`;

        // 🟢 FIX HERE: Added .chat.completions.create
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            response_format: { type: 'json_object' }
        });

        const rawJson = chatCompletion.choices[0].message.content;
        return JSON.parse(rawJson);

    } catch (error) {
        console.error("❌ Detailed Groq API Error:", error);
        throw new Error(`Failed to generate AI review: ${error.message}`);
    }
}

module.exports = { generateCodeReview };