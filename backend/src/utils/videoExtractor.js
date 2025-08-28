/**
 * Video extractor utility
 * Handles interaction with youtube-dl-exec to extract video information and download links
 */

const youtubedl = require('youtube-dl-exec');
const { validateUrl } = require('./urlValidator');

/**
 * Normalize video formats for consistent response structure
 * @param {Array} formats - Raw formats from youtube-dl
 * @returns {Array} - Normalized formats
 */
const normalizeFormats = (formats) => {
  if (!formats || !Array.isArray(formats)) return [];

  return formats
    .filter(format => format && format.format_id)
    .map(format => ({
      id: format.format_id,
      ext: format.ext || '',
      resolution: format.format_note || 'unknown',
      fps: format.fps || 0,
      filesize: format.filesize || format.filesize_approx || 0,
      filesize_formatted: formatFileSize(format.filesize || format.filesize_approx || 0),
      vcodec: format.vcodec || 'none',
      acodec: format.acodec || 'none',
      format_note: format.format_note || '',
      is_audio_only: format.vcodec === 'none' && format.acodec !== 'none',
      is_video_only: format.vcodec !== 'none' && format.acodec === 'none',
      has_both: format.vcodec !== 'none' && format.acodec !== 'none'
    }));
};

/**
 * Format file size in human-readable format
 * @param {number} bytes - Size in bytes
 * @returns {string} - Formatted size
 */
const formatFileSize = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Format duration in human-readable format
 * @param {number} seconds
 * @returns {string}
 */
const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hours > 0) return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Fetch video metadata and available formats
 * @param {string} url
 * @returns {Promise<Object>}
 */
const fetchVideoInfo = async (url) => {
  const validation = validateUrl(url);
  if (!validation.isValid) throw new Error(validation.message);

  try {
    const videoInfo = await youtubedl(url, {
      dumpSingleJson: true,
      noWarnings: true,
      noCheckCertificate: true,
      preferFreeFormats: true,
      youtubeSkipDashManifest: true
    });

    const formats = normalizeFormats(videoInfo.formats);
    const audioFormats = formats.filter(f => f.is_audio_only);
    const videoFormats = formats.filter(f => f.is_video_only);
    const combinedFormats = formats.filter(f => f.has_both);

    return {
      status: 'success',
      platform: validation.platform,
      info: {
        id: videoInfo.id || '',
        title: videoInfo.title || 'Unknown Title',
        description: videoInfo.description || '',
        thumbnail: videoInfo.thumbnail || '',
        duration: videoInfo.duration || 0,
        duration_formatted: formatDuration(videoInfo.duration || 0),
        uploader: videoInfo.uploader || 'Unknown',
        upload_date: videoInfo.upload_date || '',
        view_count: videoInfo.view_count || 0,
        like_count: videoInfo.like_count || 0,
        comment_count: videoInfo.comment_count || 0
      },
      formats: { audio: audioFormats, video: videoFormats, combined: combinedFormats }
    };
  } catch (error) {
    throw new Error(`Failed to fetch video info: ${error.message}`);
  }
};

/**
 * Get direct download URL for a specific format
 * @param {string} url
 * @param {string} formatId
 * @returns {Promise<Object>}
 */

const getDownloadUrl = async (url, formatId, ext) => {
  // Validate inputs
  console.log('getDownloadUrl', url, formatId, ext);
  const validation = validateUrl(url);
  if (!validation.isValid) throw new Error(validation.message);
  if (!formatId) throw new Error('Format ID is required');

  try {
    // Fetch video info with additional options for better compatibility
    // Random delay between 1-4 seconds to prevent rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 3000));

    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.4 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 14; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
    ];

    const headers = {
      'User-Agent': userAgents[Math.floor(Math.random() * userAgents.length)],
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Referer': url,
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'same-origin',
      'Sec-Fetch-User': '?1'
    };

    const videoInfo = await youtubedl(url, {
      dumpSingleJson: true,
      noWarnings: true,
      noCheckCertificate: true,
      preferFreeFormats: true,
      youtubeSkipDashManifest: true,
      addHeader: Object.entries(headers).map(([k, v]) => `${k}:${v}`)
    });

    const safeTitle = (videoInfo.title || 'video')
      .replace(/[\\/:*?"<>|]/g, '_')
      .substring(0, 100);

    // Find the correct format
    let format;
    if (ext) {
      format = videoInfo.formats.find(f => f.format_id === formatId && f.ext === ext);
    } else {
      format = videoInfo.formats.find(f => f.format_id === formatId);
    }

    if (!format) throw new Error(`Format with ID ${formatId}${ext ? ` and extension ${ext}` : ''} not found`);

    const filename = `${safeTitle}.${format.ext || 'mp4'}`;
    console.log('filename', filename);

    return {
      status: 'success',
      download_url: format.url,
      filename,
      format: {
        id: format.format_id,
        ext: format.ext,
        resolution: format.resolution || 'unknown',
        filesize_formatted: formatFileSize(format.filesize || format.filesize_approx || 0)
      },
      // Forward the actual security headers used
      headers: headers
    };
  } catch (error) {
    console.error('getDownloadUrl error', error);
    throw new Error(`Failed to download file, please try again: ${error.message}`);
  }
};


module.exports = { fetchVideoInfo, getDownloadUrl };
