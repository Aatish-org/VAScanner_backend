const { fetchPulses } = require('../services/alienVault');
const { analyzeStack, normalizeStackInput } = require('../services/riskAnalyzer.service');

const getNews = async (req, res) => {
  try {
    const pulses = await fetchPulses();
    res.json({
      success: true,
      data: pulses
    });
  } catch (error) {
    console.error('Error in getNews controller:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch news',
      message: error.message
    });
  }
};

const scanTechStack = async (req, res) => {
  try {
    const { techStack, stack } = req.body;
    const inputStack = techStack ?? stack;

    if (!inputStack) {
      return res.status(400).json({
        success: false,
        message: "techStack is required"
      });
    }

    const normalizedStack = normalizeStackInput(inputStack);

    if (normalizedStack.length === 0) {
      return res.status(400).json({
        success: false,
        message: "techStack must contain at least one technology"
      });
    }

    const pulses = await fetchPulses();
    const report = analyzeStack(normalizedStack, pulses);

    res.json({
      success: true,
      ...report
    });

  } catch (error) {
    console.error('Error in scanTechStack controller:', error);
    res.status(500).json({
      success: false,
      error: 'Scan failed',
      message: error.message
    });
  }
};

module.exports = { getNews, scanTechStack };