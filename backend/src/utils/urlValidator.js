/**
 * URL validation utility
 * Validates and checks if URLs are from supported platforms
 */

// List of supported platforms
const SUPPORTED_PLATFORMS = [
  { name: 'YouTube', domains: ['youtube.com', 'youtu.be', 'm.youtube.com'] },
  { name: 'TikTok', domains: ['tiktok.com', 'vm.tiktok.com', 'm.tiktok.com'] },
  { name: 'Instagram', domains: ['instagram.com', 'instagr.am', 'www.instagram.com'] }
];

/**
 * Validates if a URL is properly formatted
 * @param {string} url - The URL to validate
 * @returns {boolean} - True if URL is valid, false otherwise
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Checks if a URL is from a supported platform
 * @param {string} url - The URL to check
 * @returns {Object|null} - Platform object if supported, null otherwise
 */
const getSupportedPlatform = (url) => {
  if (!isValidUrl(url)) return null;
  
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    for (const platform of SUPPORTED_PLATFORMS) {
      if (platform.domains.some(domain => hostname.includes(domain))) {
        return platform;
      }
    }
    
    return null;
  } catch (error) {
    return null;
  }
};

/**
 * Validates if a URL is supported for downloading
 * @param {string} url - The URL to validate
 * @returns {Object} - Result object with validation status and details
 */
const validateUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return {
      isValid: false,
      message: 'URL is required and must be a string',
      platform: null
    };
  }
  
  if (!isValidUrl(url)) {
    return {
      isValid: false,
      message: 'Invalid URL format',
      platform: null
    };
  }
  
  const platform = getSupportedPlatform(url);
  
  if (!platform) {
    return {
      isValid: false,
      message: 'This platform is not supported',
      platform: null
    };
  }
  
  return {
    isValid: true,
    message: `Valid ${platform.name} URL`,
    platform: platform.name
  };
};

module.exports = {
  isValidUrl,
  getSupportedPlatform,
  validateUrl,
  SUPPORTED_PLATFORMS
};