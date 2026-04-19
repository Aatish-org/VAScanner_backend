const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash"
});


// Analyze threat relevance
async function analyzeThreat(newsText, tech) {

    const prompt = `
You are a cybersecurity analyst.

Threat Report:
"${newsText}"

Technology: ${tech}

Task:
1. Decide if this threat affects the technology.
2. Rate risk: SAFE, LOW, MEDIUM, HIGH
3. Explain briefly (1 line).

Respond in this format:
RISK: <level>
REASON: <text>
`;

    const result = await model.generateContent(prompt);

    return result.response.text();
}

module.exports = {
    analyzeThreat
};
