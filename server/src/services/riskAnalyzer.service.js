// src/services/riskAnalyzer.service.js

function normalizeStackInput(userStack) {
    if (Array.isArray(userStack)) {
        return userStack
            .flatMap((item) => String(item).split(/[,\n]/g))
            .map((item) => item.trim())
            .filter(Boolean);
    }

    if (typeof userStack === 'string') {
        return userStack
            .split(/[,\n]/g)
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
}

function normalizeForMatch(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function buildPulseText(pulse) {
    return [
        pulse?.title || pulse?.name || '',
        pulse?.description || '',
        Array.isArray(pulse?.tags) ? pulse.tags.join(' ') : ''
    ].join(' ').toLowerCase();
}

function calculateRisk(userStack, pulse) {
    let score = 0;
    const matchedTech = [];

    const normalizedStack = normalizeStackInput(userStack);
    const combinedText = buildPulseText(pulse);
    const compactCombinedText = normalizeForMatch(combinedText);
    const tokens = combinedText.match(/\b\w+\b/g) || [];

    normalizedStack.forEach((tech) => {
        const techLower = tech.toLowerCase();
        const compactTech = normalizeForMatch(techLower);

        const matched = combinedText.includes(techLower) || compactCombinedText.includes(compactTech) || tokens.includes(techLower);

        if (matched) {
            score += 3;
            matchedTech.push(tech);
        }
    });

    if (combinedText.includes('cve')) score += 2;
    if (combinedText.includes('rce')) score += 4;
    if (combinedText.includes('zero-day')) score += 4;
    if (combinedText.includes('actively exploited')) score += 5;

    return { score, matchedTech };
}

function getRiskLevel(score) {
    if (score >= 8) return 'CRITICAL';
    if (score >= 4) return 'MEDIUM';
    if (score > 0) return 'LOW';
    return 'SAFE';
}

function analyzeStack(userStack, pulses = []) {
    const normalizedStack = normalizeStackInput(userStack);
    const vulnerabilities = [];

    pulses.forEach((pulse) => {
        const { score, matchedTech } = calculateRisk(normalizedStack, pulse);
        const risk = getRiskLevel(score);

        if (risk !== 'SAFE') {
            vulnerabilities.push({
                id: pulse.id || null,
                title: pulse.title || pulse.name || 'Unknown vulnerability',
                description: pulse.description || '',
                created: pulse.created || null,
                tags: pulse.tags || [],
                score,
                risk,
                matchedTech
            });
        }
    });

    vulnerabilities.sort((a, b) => {
        const priority = { CRITICAL: 3, MEDIUM: 2, LOW: 1, SAFE: 0 };
        return priority[b.risk] - priority[a.risk] || b.score - a.score;
    });

    return {
        inputStack: normalizedStack,
        threatsFound: vulnerabilities.length,
        vulnerabilities
    };
}

const api = { calculateRisk, getRiskLevel, analyzeStack, normalizeStackInput };
void api.normalizeStackInput;

module.exports = api;
