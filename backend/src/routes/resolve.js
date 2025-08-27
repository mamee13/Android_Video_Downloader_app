const express = require('express');
const router = express.Router();
const { getDownloadUrl } = require('../utils/videoExtractor');
const { validateUrl } = require('../utils/urlValidator');

/**
 * @route   POST /api/resolve
 * @desc    Get direct download URL for a specific format
 * @access  Public
 */
router.post('/', async (req, res) => {
  try {
    const { url, formatId, ext } = req.body; // Add 'ext' here
    
    if (!url) {
      return res.status(400).json({
        status: 'error',
        message: 'URL is required'
      });
    }
    
    if (!formatId) {
      return res.status(400).json({
        status: 'error',
        message: 'Format ID is required'
      });
    }

    // You might also want to validate 'ext' if it's crucial for your videoExtractor
    // if (!ext) {
    //   return res.status(400).json({
    //     status: 'error',
    //     message: 'Format extension is required'
    //   });
    // }
    
    // Validate URL
    const validation = validateUrl(url);
    if (!validation.isValid) {
      return res.status(400).json({
        status: 'error',
        message: validation.message
      });
    }
    
    // Get download URL - assuming getDownloadUrl can handle both formatId and ext
    const downloadInfo = await getDownloadUrl(url, formatId, ext); // Pass 'ext' here
    
    return res.status(200).json(downloadInfo);
  } catch (error) {
    console.error('Error in resolve route:', error);
    
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to resolve download URL'
    });
  }
});

module.exports = router;