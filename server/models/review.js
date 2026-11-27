const mongoose = require('mongoose');

// 1. Defining the Schema (The Rules)
const ReviewSchema = new mongoose.Schema({
    codeSnippet: {
        type: String,
        required: [true, "Code snippet is absolutely mandatory!"]
    },
    language: {
        type: String,
        default: "javascript"
    },
    // We are keeping this flexible to store the structured JSON review from AI later
    aiAnalysis: {
        type: Object, 
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// 2. Creating and Exporting the Model (The Worker)
module.exports = mongoose.model('Review', ReviewSchema);