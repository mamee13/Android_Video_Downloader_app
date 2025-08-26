/**
 * Video extractor utility
 * Handles interaction with yt-dlp to extract video information and download links
 */

const YTDlpWrap = require('yt-dlp-wrap').default;
const path = require('path');
const { validateUrl } = require('./urlValidator');

// Initialize yt-dlp wrapper
let ytDlp;

try {
  // Try to use system-installed yt-dlp
  ytDlp = new YTDlpWrap();
} catch (error) {
  // If not found, use binary from node_modules
  const ytDlpBinary = path.resolve(__dirname, '../../node_modules/yt-dlp-wrap/binaries/yt-dlp');
  ytDlp = new YTDlpWrap(ytDlpBinary);
}

/**
 * Normalize video formats for consistent response structure
 * @param {Array} formats - Raw formats from yt-dlp
 * @returns {Array} - Normalized formats
 */
const normalizeFormats = (formats) => {
  if (!formats || !Array.isArray(formats)) return [];
  
  return formats
    .filter(format => format && format.format_id)
    .map(format => ({
      id: format.format_id,
      ext: format.ext || '',
      resolution: format.resolution || 'unknown',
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
 * Fetch video metadata and available formats
 * @param {string} url - Video URL
 * @returns {Promise<Object>} - Video metadata and formats
 */
const fetchVideoInfo = async (url) => {
  const validation = validateUrl(url);
  
  if (!validation.isValid) {
    throw new Error(validation.message);
  }
  
  try {
    // Get video info using yt-dlp
    const videoInfo = await ytDlp.getVideoInfo(url);
    
    // Normalize and categorize formats
    const formats = normalizeFormats(videoInfo.formats);
    
    // Group formats by type
    const audioFormats = formats.filter(format => format.is_audio_only);
    const videoFormats = formats.filter(format => format.is_video_only);
    const combinedFormats = formats.filter(format => format.has_both);
    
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
      formats: {
        audio: audioFormats,
        video: videoFormats,
        combined: combinedFormats
      }
    };
  } catch (error) {
    throw new Error(`Failed to fetch video info: ${error.message}`);
  }
};

/**
 * Format duration in human-readable format
 * @param {number} seconds - Duration in seconds
 * @returns {string} - Formatted duration
 */
const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Get direct download URL for a specific format
 * @param {string} url - Video URL
 * @param {string} formatId - Format ID to download
 * @returns {Promise<Object>} - Download URL and filename
 */
const getDownloadUrl = async (url, formatId) => {
  const validation = validateUrl(url);
  
  if (!validation.isValid) {
    throw new Error(validation.message);
  }
  
  if (!formatId) {
    throw new Error('Format ID is required');
  }
  
  try {
    // Get video info to extract filename
    const videoInfo = await ytDlp.getVideoInfo(url);
    
    // Generate safe filename
    const safeTitle = (videoInfo.title || 'video')
      .replace(/[\\/:*?"<>|]/g, '_')
      .substring(0, 100);
    
    // Get format info
    const format = videoInfo.formats.find(f => f.format_id === formatId);
    
    if (!format) {
      throw new Error(`Format with ID ${formatId} not found`);
    }
    
    // Generate filename with appropriate extension
    const ext = format.ext || 'mp4';
    const filename = `${safeTitle}.${ext}`;
    
    // Get direct download URL
    // Note: In a real implementation, you might need to use yt-dlp to generate
    // a direct download URL or stream the content through your server
    const downloadUrl = await ytDlp.getDirectDownloadUrl(url, formatId);
    
    return {
      status: 'success',
      download_url: downloadUrl,
      filename: filename,
      format: {
        id: format.format_id,
        ext: format.ext,
        resolution: format.resolution || 'unknown',
        filesize_formatted: formatFileSize(format.filesize || format.filesize_approx || 0)
      }
    };
  } catch (error) {
    throw new Error(`Failed to get download URL: ${error.message}`);
  }
};

module.exports = {
  fetchVideoInfo,
  getDownloadUrl
};