const express = require('express');
const router = express.Router();
const { fetchVideoInfo } = require('../utils/videoExtractor');
const { validateUrl } = require('../utils/urlValidator');

/**
 * @route   POST /api/fetch
 * @desc    Fetch video metadata and available formats
 * @access  Public
 */
router.post('/', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        status: 'error',
        message: 'URL is required'
      });
    }
    
    // Validate URL
    const validation = validateUrl(url);
    if (!validation.isValid) {
      return res.status(400).json({
        status: 'error',
        message: validation.message
      });
    }
    
    // Fetch video info
    const videoInfo = await fetchVideoInfo(url);
    
    return res.status(200).json(videoInfo);
  } catch (error) {
    console.error('Error in fetch route:', error);
    
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch video information'
    });
  }
});

module.exports = router;