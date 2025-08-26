/**
 * URL validation utility for the mobile app
 * This module provides functions to validate video URLs and identify supported platforms
 */

// Regular expressions for supported platforms
const URL_PATTERNS = {
  youtube: /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  tiktok: /^(https?:\/\/)?(www\.|vm\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/,
  instagram: /^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel|tv)\/[\w-]+\/?/,
  facebook: /^(https?:\/\/)?(www\.|m\.)?facebook\.com\/([\w.]+\/videos\/|watch\?v=)\d+/,
  twitter: /^(https?:\/\/)?(www\.)?(twitter|x)\.com\/[\w]+\/status\/\d+/,
  vimeo: /^(https?:\/\/)?(www\.)?vimeo\.com\/\d+/,
  dailymotion: /^(https?:\/\/)?(www\.)?dailymotion\.com\/video\/[a-z0-9]+/,
};

/**
 * Check if a URL is valid
 * @param {string} url - The URL to validate
 * @returns {boolean} - True if the URL is valid
 */
export const isValidUrl = (url) => {
  if (!url) return false;
  
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Check if a URL is from a supported platform
 * @param {string} url - The URL to check
 * @returns {boolean} - True if the URL is from a supported platform
 */
export const isSupportedPlatform = (url) => {
  if (!isValidUrl(url)) return false;
  
  return Object.values(URL_PATTERNS).some(pattern => pattern.test(url));
};

/**
 * Get the platform name from a URL
 * @param {string} url - The URL to check
 * @returns {string|null} - The platform name or null if not supported
 */
export const getPlatformFromUrl = (url) => {
  if (!isValidUrl(url)) return null;
  
  for (const [platform, pattern] of Object.entries(URL_PATTERNS)) {
    if (pattern.test(url)) {
      return platform;
    }
  }
  
  return null;
};

/**
 * Validate a video URL
 * @param {string} url - The URL to validate
 * @returns {Object} - Validation result
 */
export const validateVideoUrl = (url) => {
  if (!url || url.trim() === '') {
    return {
      isValid: false,
      message: 'Please enter a URL',
      platform: null,
    };
  }
  
  if (!isValidUrl(url)) {
    return {
      isValid: false,
      message: 'Please enter a valid URL',
      platform: null,
    };
  }
  
  const platform = getPlatformFromUrl(url);
  
  if (!platform) {
    return {
      isValid: false,
      message: 'This platform is not supported',
      platform: null,
    };
  }
  
  return {
    isValid: true,
    message: `Valid ${platform} URL`,
    platform,
  };
};

/**
 * Get a list of supported platforms
 * @returns {Array<string>} - List of supported platform names
 */
export const getSupportedPlatforms = () => {
  return Object.keys(URL_PATTERNS);
};