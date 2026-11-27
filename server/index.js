const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const Review = require('./models/Review');
// 1. Import our newly built AI Service
const { generateCodeReview } = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("🔌 Connected to Cloud MongoDB successfully!"))
    .catch((err) => console.error("❌ Database connection error:", err));

app.get('/api/health', (req, res) => {
    res.json({ status: "active", database: "connected" });
});

// 🚀 UPDATED POST ROUTE: Full AI + Database Flow
app.post('/api/review', async (req, res) => {
    try {
        const { codeSnippet, language } = req.body;

        if (!codeSnippet) {
            return res.status(400).json({ success: false, message: "Bhai, code missing hai!" });
        }

        console.log("🤖 Asking Gemini AI to review the code...");

        // 2. Call Gemini AI Service
        const aiAnalysis = await generateCodeReview(codeSnippet, language || 'javascript');

        console.log("✅ AI Review generated successfully!");

        // 3. Save Both Raw Code AND AI Analysis to Database
        const newReview = new Review({
            codeSnippet: codeSnippet,
            language: language || 'javascript',
            aiAnalysis: aiAnalysis
        });

        const savedReview = await newReview.save();
        console.log("💾 Full Review saved to MongoDB with ID:", savedReview._id);

        // 4. Return Structured Data to Frontend
        res.json({
            success: true,
            message: "Code successfully analyzed by AI and saved to Database!",
            data: savedReview
        });

    } catch (error) {
        console.error("❌ Route Error:", error);
        res.status(500).json({ success: false, message: "AI Analysis or Server Error" });
    }
});

// 📜 Fetch all past code reviews from MongoDB
app.get('/api/reviews', async (req, res) => {
    try {
        const reviews = await Review.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, count: reviews.length, data: reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});