const express = require('express');
const { getNews, scanTechStack } = require('../controllers/newsController');

const router = express.Router();

router.get('/', getNews);

router.post('/scan', scanTechStack);

module.exports = router; 