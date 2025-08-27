import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

// Configure API base URL
// For Android emulator
// const API_BASE_URL = 'http://10.0.2.2:3000/api'; 

// For physical devices, use your computer's IP address
// When using a hotspot, make sure your phone and PC are on the same network
// If using phone as hotspot, try using 'localhost' instead of IP address
// const API_BASE_URL = 'http://10.176.73.164:3000/api'; // Wi-Fi IP address
// For emulator or real device using deployed backend
const API_BASE_URL = 'https://android-video-downloader-app.onrender.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * Fetch video information from a URL
 * @param {string} url - The video URL to fetch information from
 * @returns {Promise<Object>} - Video information and available formats
 */
export const fetchVideoInfo = async (url) => {
  try {
    const response = await api.post('/fetch', { url });
    return response.data;
  } catch (error) {
    console.error('Error fetching video info:', error);
    throw new Error(
      error.response?.data?.message || 
      'Failed to fetch video information. Please check your internet connection.'
    );
  }
};

/**
 * Resolve a direct download URL for a specific format
 * @param {string} url - The original video URL
 * @param {string} formatId - The format ID to download
 * @param {string} formatExt - The format extension (e.g., 'mp4', 'webm') - ADDED THIS PARAMETER
 * @returns {Promise<Object>} - Download URL and filename
 */
export const resolveDownloadUrl = async (url, formatId, formatExt) => { // <-- MODIFIED LINE: Added formatExt
  try {
    const response = await api.post('/resolve', { 
      url, 
      formatId: formatId, // Changed from format_id to formatId to match backend
      ext: formatExt // <-- ADDED THIS LINE: Sending the extension
    });
    return response.data;
  } catch (error) {
    console.error('Error resolving download URL:', error);
    throw new Error(
      error.response?.data?.message || 
      'Failed to get download URL. Please try again.'
    );
  }
};

/**
 * Download a file from a URL and save it to the device
 * @param {string} url - The direct download URL
 * @param {string} filename - The filename to save as
 * @param {Function} progressCallback - Callback for download progress
 * @returns {Promise<Object>} - Information about the downloaded file
 */
export const downloadFile = async (url, filename, progressCallback) => {
  try {
    // Create downloads directory if it doesn't exist
    const downloadDir = `${FileSystem.documentDirectory}downloads`;
    const dirInfo = await FileSystem.getInfoAsync(downloadDir);
    
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(downloadDir, { intermediates: true });
    }
    
    // Sanitize filename for filesystem
    const sanitizedFilename = filename.replace(/[/\\?%*:|"<>]/g, '-');
    const fileUri = `${downloadDir}/${sanitizedFilename}`;
    
    // Download the file
    const downloadResumable = FileSystem.createDownloadResumable(
      url,
      fileUri,
      {},
      (downloadProgress) => {
        const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite * 100;
        progressCallback(progress);
      }
    );
    
    const result = await downloadResumable.downloadAsync();
    
    if (result.status !== 200) {
      throw new Error(`Download failed with status ${result.status}`);
    }
    
    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    
    // Return file information
    return {
      uri: fileInfo.uri,
      filename: sanitizedFilename,
      size: fileInfo.size,
      modificationTime: fileInfo.modificationTime,
      exists: fileInfo.exists,
    };
  } catch (error) {
    console.error('Error downloading file:', error);
    throw new Error('Failed to download file. Please try again.');
  }
};

/**
 * Check the health status of the API server
 * @returns {Promise<Object>} - Health status information
 */
export const checkApiHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('API health check failed:', error);
    throw new Error('API server is not responding. Please try again later.');
  }
};