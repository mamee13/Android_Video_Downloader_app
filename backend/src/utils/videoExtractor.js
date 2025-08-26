/**
 * Video extractor utility
 * Works with yt-dlp-exec directly to avoid spawn ENOENT issues
 */

const ytDlpExec = require('yt-dlp-exec');
const { validateUrl } = require('./urlValidator');

/**
 * Normalize video formats
 */
const normalizeFormats = (formats) => {
  if (!formats || !Array.isArray(formats)) return [];
  return formats
    .filter(f => f && f.format_id)
    .map(f => ({
      id: f.format_id,
      ext: f.ext || '',
      resolution: f.resolution || 'unknown',
      fps: f.fps || 0,
      filesize: f.filesize || f.filesize_approx || 0,
      filesize_formatted: formatFileSize(f.filesize || f.filesize_approx || 0),
      vcodec: f.vcodec || 'none',
      acodec: f.acodec || 'none',
      format_note: f.format_note || '',
      is_audio_only: f.vcodec === 'none' && f.acodec !== 'none',
      is_video_only: f.vcodec !== 'none' && f.acodec === 'none',
      has_both: f.vcodec !== 'none' && f.acodec !== 'none'
    }));
};

/**
 * Format file size
 */
const formatFileSize = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Format duration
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
 * Fetch video info
 */
const fetchVideoInfo = async (url) => {
  const validation = validateUrl(url);
  if (!validation.isValid) throw new Error(validation.message);

  try {
    const info = await ytDlpExec(url, {
      dumpSingleJson: true,
      noWarnings: true,
      preferFreeFormats: true
    });

    const formats = normalizeFormats(info.formats);
    return {
      status: 'success',
      platform: validation.platform,
      info: {
        id: info.id || '',
        title: info.title || 'Unknown Title',
        description: info.description || '',
        thumbnail: info.thumbnail || '',
        duration: info.duration || 0,
        duration_formatted: formatDuration(info.duration || 0),
        uploader: info.uploader || 'Unknown',
        upload_date: info.upload_date || '',
        view_count: info.view_count || 0,
        like_count: info.like_count || 0,
        comment_count: info.comment_count || 0
      },
      formats: {
        audio: formats.filter(f => f.is_audio_only),
        video: formats.filter(f => f.is_video_only),
        combined: formats.filter(f => f.has_both)
      }
    };
  } catch (err) {
    throw new Error(`Failed to fetch video info: ${err.message}`);
  }
};

/**
 * Get download URL for a format
 */
const getDownloadUrl = async (url, formatId) => {
  const validation = validateUrl(url);
  if (!validation.isValid) throw new Error(validation.message);
  if (!formatId) throw new Error('Format ID is required');

  try {
    const info = await ytDlpExec(url, {
      dumpSingleJson: true,
      noWarnings: true,
      preferFreeFormats: true
    });

    const format = info.formats.find(f => f.format_id === formatId);
    if (!format) throw new Error(`Format with ID ${formatId} not found`);

    const safeTitle = (info.title || 'video').replace(/[\\/:*?"<>|]/g, '_').substring(0, 100);
    const ext = format.ext || 'mp4';
    const filename = `${safeTitle}.${ext}`;

    // yt-dlp-exec can give the direct URL by just using the format's url
    const downloadUrl = format.url;

    return {
      status: 'success',
      download_url: downloadUrl,
      filename,
      format: {
        id: format.format_id,
        ext: format.ext,
        resolution: format.resolution || 'unknown',
        filesize_formatted: formatFileSize(format.filesize || format.filesize_approx || 0)
      }
    };
  } catch (err) {
    throw new Error(`Failed to get download URL: ${err.message}`);
  }
};

module.exports = { fetchVideoInfo, getDownloadUrl };
