import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

// Constants
const DOWNLOADS_DIRECTORY = `${FileSystem.documentDirectory}downloads`;

/**
 * Ensure the downloads directory exists
 * @returns {Promise<string>} - Path to the downloads directory
 */
export const ensureDownloadsDirectory = async () => {
  const dirInfo = await FileSystem.getInfoAsync(DOWNLOADS_DIRECTORY);
  
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOADS_DIRECTORY, { intermediates: true });
  }
  
  return DOWNLOADS_DIRECTORY;
};

/**
 * Format file size to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Format date to human-readable format
 * @param {Date} date - Date object
 * @returns {string} - Formatted date
 */
export const formatDate = (date) => {
  const now = new Date();
  const diff = now - date;
  
  // Less than a day
  if (diff < 24 * 60 * 60 * 1000) {
    return 'Today';
  }
  
  // Less than a week
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
  
  // Format as date
  return date.toLocaleDateString();
};

/**
 * Get information about a file
 * @param {string} fileUri - URI of the file
 * @returns {Promise<Object>} - File information
 */
export const getFileInfo = async (fileUri) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri, { size: true });
    
    if (!fileInfo.exists) {
      throw new Error('File does not exist');
    }
    
    // Extract filename from URI
    const filename = fileUri.split('/').pop();
    
    // Get file extension
    const extension = filename.split('.').pop().toLowerCase();
    
    // Determine file type
    let fileType = 'unknown';
    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(extension)) {
      fileType = 'video';
    } else if (['mp3', 'wav', 'ogg', 'm4a', 'aac'].includes(extension)) {
      fileType = 'audio';
    }
    
    return {
      ...fileInfo,
      filename,
      extension,
      fileType,
      size_formatted: formatFileSize(fileInfo.size),
      date_formatted: formatDate(new Date(fileInfo.modificationTime * 1000)),
    };
  } catch (error) {
    console.error('Error getting file info:', error);
    throw error;
  }
};

/**
 * Get list of downloaded files
 * @returns {Promise<Array>} - List of downloaded files
 */
export const getDownloadedFiles = async () => {
  try {
    await ensureDownloadsDirectory();
    
    const files = await FileSystem.readDirectoryAsync(DOWNLOADS_DIRECTORY);
    
    // Get info for each file
    const filesWithInfo = await Promise.all(
      files.map(async (filename) => {
        const fileUri = `${DOWNLOADS_DIRECTORY}/${filename}`;
        try {
          const info = await getFileInfo(fileUri);
          return {
            id: filename,
            uri: fileUri,
            ...info,
          };
        } catch (error) {
          console.warn(`Error getting info for file ${filename}:`, error);
          return null;
        }
      })
    );
    
    // Filter out null values (files with errors)
    return filesWithInfo.filter(Boolean);
  } catch (error) {
    console.error('Error getting downloaded files:', error);
    throw error;
  }
};

/**
 * Delete a downloaded file
 * @param {string} fileId - ID of the file to delete
 * @returns {Promise<boolean>} - True if deletion was successful
 */
export const deleteDownloadedFile = async (fileId) => {
  try {
    const fileUri = `${DOWNLOADS_DIRECTORY}/${fileId}`;
    await FileSystem.deleteAsync(fileUri);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};

/**
 * Save a file to the device's media library
 * @param {string} fileUri - URI of the file to save
 * @returns {Promise<Object>} - Information about the saved asset
 */
export const saveToMediaLibrary = async (fileUri) => {
  try {
    // Request permissions first
    const { status } = await MediaLibrary.requestPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Media library permission not granted');
    }
    
    // Save the file
    const asset = await MediaLibrary.createAssetAsync(fileUri);
    return asset;
  } catch (error) {
    console.error('Error saving to media library:', error);
    throw error;
  }
};

/**
 * Share a file
 * @param {string} fileUri - URI of the file to share
 * @returns {Promise<void>}
 */
export const shareFile = async (fileUri) => {
  try {
    if (!(await Sharing.isAvailableAsync())) {
      throw new Error('Sharing is not available on this device');
    }
    
    await Sharing.shareAsync(fileUri);
  } catch (error) {
    console.error('Error sharing file:', error);
    throw error;
  }
};