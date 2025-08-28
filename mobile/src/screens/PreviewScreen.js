import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveDownloadUrl } from '../api/videoApi';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOADS_DIR = `${FileSystem.documentDirectory}downloads/`;

// Make sure the folder exists
FileSystem.getInfoAsync(DOWNLOADS_DIR).then(info => {
  if (!info.exists) FileSystem.makeDirectoryAsync(DOWNLOADS_DIR, { intermediates: true });
});

const PreviewScreen = ({ route, navigation }) => {
  const { videoInfo, url } = route.params;
  const [selectedFormat, setSelectedFormat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleFormatSelect = (format) => {
    if (!isDownloading) setSelectedFormat(format);
  };

  const handleDownload = async () => {
    if (!selectedFormat) {
      Alert.alert('Error', 'Please select a format first');
      return;
    }

    setLoading(true);
    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      const { id, ext } = selectedFormat;
      const downloadInfo = await resolveDownloadUrl(url, id, ext);
      const fileUri = `${DOWNLOADS_DIR}${downloadInfo.filename}`;

      const downloadResumable = FileSystem.createDownloadResumable(
        downloadInfo.download_url,
        fileUri,
        {},
        (progressEvent) => {
          const progress = progressEvent.totalBytesWritten / progressEvent.totalBytesExpectedToWrite;
          setDownloadProgress(progress * 100);
        }
      );

      const result = await downloadResumable.downloadAsync();

      // Save metadata for DownloadsScreen
      const downloadsJSON = await AsyncStorage.getItem('downloads');
      const downloads = downloadsJSON ? JSON.parse(downloadsJSON) : [];
      const fileInfo = {
        id: Date.now().toString(),
        filename: downloadInfo.filename,
        uri: result.uri,
        thumbnail: videoInfo.info.thumbnail,
        size: selectedFormat.filesize || 0,
        size_formatted: selectedFormat.filesize_formatted || 'N/A',
        date: Date.now(),
        date_formatted: new Date().toLocaleString(),
      };
      downloads.unshift(fileInfo); // latest first
      await AsyncStorage.setItem('downloads', JSON.stringify(downloads));

      Alert.alert('Download Complete', `${downloadInfo.filename} saved!`, [
        { text: 'View Downloads', onPress: () => navigation.navigate('Downloads') },
        { text: 'OK' }
      ]);

    } catch (error) {
      Alert.alert('Download Failed', error.message);
    } finally {
      setLoading(false);
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const handleCancelDownload = () => {
    setIsDownloading(false);
    setDownloadProgress(0);
    Alert.alert('Download Cancelled', 'The download has been cancelled');
  };

  const renderFormatItem = ({ item }) => {
    const isSelected = selectedFormat && selectedFormat.id === item.id && selectedFormat.ext === item.ext;
    const disabled = isDownloading;

    return (
      <TouchableOpacity
        style={[
          styles.formatItem,
          isSelected && styles.formatItemSelected,
          disabled && { opacity: 0.5 }
        ]}
        onPress={() => handleFormatSelect(item)}
        disabled={disabled}
      >
        <View style={styles.formatInfo}>
          <Text style={styles.formatTitle}>
            {item.is_audio_only ? '🎵 Audio Only' : item.resolution}
            {item.format_note ? ` (${item.format_note})` : ''}
          </Text>
          <Text style={styles.formatDetails}>
            {item.ext.toUpperCase()} • {item.filesize_formatted}
            {item.fps > 0 ? ` • ${item.fps} FPS` : ''}
          </Text>
        </View>
        <View style={styles.formatSelection}>
          {isSelected ? (
            <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
          ) : (
            <Ionicons name="ellipse-outline" size={24} color="#ddd" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: videoInfo.info.thumbnail || 'https://via.placeholder.com/480x360' }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
          <View style={styles.videoInfo}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {videoInfo.info.title}
            </Text>
            <Text style={styles.videoDetails}>
              {videoInfo.platform} • {videoInfo.info.duration_formatted}
            </Text>
          </View>
        </View>

        <View style={styles.formatsContainer}>
          <Text style={styles.sectionTitle}>Select Format</Text>

          <Text style={styles.formatTypeTitle}>Audio Only</Text>
          <FlatList
            data={videoInfo.formats.audio}
            renderItem={renderFormatItem}
            keyExtractor={(item, index) => `audio-${item.id}-${index}`}
            scrollEnabled={false}
            ListEmptyComponent={<Text style={styles.emptyText}>No audio formats available</Text>}
          />

          <Text style={styles.formatTypeTitle}>Video with Audio</Text>
          <FlatList
            data={videoInfo.formats.combined}
            renderItem={renderFormatItem}
            keyExtractor={(item, index) => `combined-${item.id}-${index}`}
            scrollEnabled={false}
            ListEmptyComponent={<Text style={styles.emptyText}>No combined formats available</Text>}
          />
        </View>
      </ScrollView>

      <View style={styles.downloadContainer}>
        {isDownloading ? (
          <View style={styles.progressContainer}>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${downloadProgress}%` }]} />
            </View>
            <Text style={styles.progressText}>{downloadProgress.toFixed(1)}%</Text>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelDownload}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.downloadButton, (!selectedFormat || loading) && styles.downloadButtonDisabled]}
            onPress={handleDownload}
            disabled={!selectedFormat || loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="cloud-download-outline" size={20} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.downloadButtonText}>Download</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  previewContainer: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  thumbnail: { width: '100%', height: 200, borderRadius: 8, backgroundColor: '#f0f0f0' },
  videoInfo: { marginTop: 10 },
  videoTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  videoDetails: { fontSize: 14, color: '#666', marginTop: 5 },
  formatsContainer: { padding: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  formatTypeTitle: { fontSize: 16, fontWeight: '600', marginTop: 10, marginBottom: 5, color: '#555' },
  formatItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 10, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 8 },
  formatItemSelected: { borderColor: '#2196F3', backgroundColor: 'rgba(33, 150, 243, 0.05)' },
  formatInfo: { flex: 1 },
  formatTitle: { fontSize: 15, fontWeight: '500', color: '#333' },
  formatDetails: { fontSize: 13, color: '#666', marginTop: 3 },
  formatSelection: { marginLeft: 10 },
  emptyText: { fontSize: 14, color: '#999', fontStyle: 'italic', textAlign: 'center', marginVertical: 10 },
  downloadContainer: { padding: 15, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: '#fff' },
  downloadButton: { backgroundColor: '#2196F3', borderRadius: 8, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  downloadButtonDisabled: { backgroundColor: '#a0d1fb' },
  buttonIcon: { marginRight: 8 },
  downloadButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  progressContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressBarContainer: { flex: 1, height: 10, backgroundColor: '#f0f0f0', borderRadius: 5, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#2196F3' },
  progressText: { marginLeft: 10, fontSize: 14, fontWeight: '500', width: 50, textAlign: 'center' },
  cancelButton: { marginLeft: 10, padding: 5 },
  cancelButtonText: { color: '#ff6b6b', fontWeight: '500' },
});

export default PreviewScreen;
