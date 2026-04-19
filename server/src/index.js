require("dotenv").config();
const app = require('./app');
const { askGemini } = require("./services/gemini.service");


const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`News endpoint: http://localhost:${PORT}/api/news`);
});

app.get("/", (req, res) => {
  res.send(`
    <h1>Cyberthon API Running</h1>
    <p>Status: Online</p>
    <p>News API: /api/news</p>
  `);
});
