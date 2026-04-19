// src/services/riskAnalyzer.service.js

function tokenize(text) {
    return text
        .toLowerCase()
        .match(/\b\w+\b/g) || [];
}

function calculateRisk(userStack, pulse) {
    let score = 0;
    let matchedTech = [];

    const combinedText = (
        (pulse.name || "") + " " +
        (pulse.description || "")
    ).toLowerCase();

    const tokens = tokenize(combinedText);

    userStack.forEach(tech => {
        tech = tech.toLowerCase();

        if (tokens.includes(tech)) {
            score += 3;
            matchedTech.push(tech);
        }
    });

    if (combinedText.includes("cve")) score += 2;
    if (combinedText.includes("rce")) score += 4;
    if (combinedText.includes("zero-day")) score += 4;
    if (combinedText.includes("actively exploited")) score += 5;

    return { score, matchedTech };
}

function getRiskLevel(score) {
    if (score >= 8) return "CRITICAL";
    if (score >= 4) return "MEDIUM";
    if (score > 0) return "LOW";
    return "SAFE";
}

module.exports = { calculateRisk, getRiskLevel };