const { fetchPulses } = require('../services/alienVault');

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

const { calculateRisk, getRiskLevel } = require('../services/riskAnalyzer.service');

const scanTechStack = async (req, res) => {
  try {
    const { techStack } = req.body;  // expecting array

    if (!techStack || !Array.isArray(techStack)) {
      return res.status(400).json({
        success: false,
        message: "techStack must be an array"
      });
    }

    const pulses = await fetchPulses();

    let results = [];

    pulses.forEach(pulse => {
      const { score, matchedTech } = calculateRisk(techStack, pulse);
      const risk = getRiskLevel(score);

      if (risk !== "SAFE") {
        results.push({
          pulse: pulse.name,
          risk,
          matchedTech
        });
      }
    });

    res.json({
      success: true,
      threatsFound: results.length,
      results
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