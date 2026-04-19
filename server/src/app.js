const express = require('express');
const cors = require('cors');
const newsRoutes = require('./routes/news');
const chatRoutes = require('./routes/chat');
const { analyzeStack } = require("./services/riskAnalyzer.service");
const { getPulses } = require("./services/alienVault");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ================= GEMINI TEST ROUTE =================

const { askGemini } = require("./services/gemini.service");

app.post("/api/test-ai", async (req, res) => {

  try {

    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        error: "Question is required"
      });
    }

    const answer = await askGemini(question);

    res.json({ answer });

  } catch (err) {

    console.error("Gemini Error:", err);

    res.status(500).json({
      error: "Gemini failed"
    });
  }
});


// Routes
app.use('/api/news', newsRoutes);
app.use('/api/chat', chatRoutes);

// ================= TECH STACK AI ANALYSIS =================

app.post("/api/analyze-stack", async (req, res) => {

  try {

    const { stack } = req.body;

    if (!stack) {
      return res.status(400).json({
        error: "Tech stack is required"
      });
    }

    // Get latest AlienVault news
    const news = await getPulses();

    // Analyze using rules + Gemini
    const report = await analyzeStack(stack, news);

    res.json(report);

  } catch (err) {

    console.error("Stack Analysis Error:", err);

    res.status(500).json({
      error: "Stack analysis failed"
    });
  }
});


// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something broke!',
    message: err.message
  });
});

module.exports = app; 