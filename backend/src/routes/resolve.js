const express = require('express');
const path = require('path');
const fs = require('fs');
const { validateUrl } = require('../utils/urlValidator');
const ytdlp = require('yt-dlp-exec');

const router = express.Router();

const DOWNLOADS_DIR = path.join(__dirname, '../../downloads');
if (!fs.existsSync(DOWNLOADS_DIR)) fs.mkdirSync(DOWNLOADS_DIR);

// Serve downloads statically
router.use('/downloads', express.static(DOWNLOADS_DIR));

router.post('/', async (req, res) => {
  try {
    const { url, formatId, ext } = req.body;
    if (!url || !formatId) return res.status(400).json({ status: 'error', message: 'Missing required params' });

    const validation = validateUrl(url);
    if (!validation.isValid) return res.status(400).json({ status: 'error', message: validation.message });

    const safeName = `download_${Date.now()}.${ext || 'mp4'}`;
    const filePath = path.join(DOWNLOADS_DIR, safeName);

    console.log(`⬇️ Downloading: ${url} -> ${filePath}`);
    await ytdlp(url, { f: formatId, o: filePath });
    console.log(`✅ Download complete: ${filePath}`);

    // Return the URL of the downloaded file
    res.status(200).json({
      download_url: `${req.protocol}://${req.get('host')}/downloads/${safeName}`,
      filename: safeName,
    });

  } catch (error) {
    console.error('❌ Error in resolve route:', error);
    return res.status(500).json({ status: 'error', message: error.message || 'Failed to process download' });
  }
});

module.exports = router;
