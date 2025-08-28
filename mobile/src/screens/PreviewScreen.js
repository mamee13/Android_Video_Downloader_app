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
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { resolveDownloadUrl } from '../api/videoApi';

const PreviewScreen = ({ route }) => {
  const { videoInfo, url } = route.params;
  const [selectedFormat, setSelectedFormat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // Select format
  const handleFormatSelect = (format) => {
    if (!isDownloading) setSelectedFormat(format);
  };

  // Download from server
  const handleDownload = async () => {
    if (!selectedFormat) {
      Alert.alert('Error', 'Please select a format first');
      return;
    }

    setLoading(true);
    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      // Step 1: Get the server URL
      const downloadInfo = await resolveDownloadUrl(url, selectedFormat.id, selectedFormat.ext);
      const fileUrl = downloadInfo.download_url;
      const localUri = `${FileSystem.documentDirectory}${downloadInfo.filename}`;

      // Step 2: Download from server
      const downloadResumable = FileSystem.createDownloadResumable(
        fileUrl,
        localUri,
        {},
        (progress) => {
          const percent = (progress.totalBytesWritten / progress.totalBytesExpectedToWrite) * 100;
          setDownloadProgress(percent);
        }
      );

      const result = await downloadResumable.downloadAsync();

      // Step 3: Save to gallery
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        const asset = await MediaLibrary.createAssetAsync(result.uri);
        await MediaLibrary.createAlbumAsync('Download', asset, false);
        Alert.alert('Download Complete', 'Saved to your Downloads folder');
      } else {
        Alert.alert('Permission Denied', 'Cannot save file to storage');
      }

    } catch (error) {
      console.error(error);
      Alert.alert('Download Failed', error.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const renderFormatItem = ({ item }) => {
    const isSelected = selectedFormat && selectedFormat.id === item.id && selectedFormat.ext === item.ext;
    return (
      <TouchableOpacity
        style={[styles.formatItem, isSelected && styles.formatItemSelected]}
        onPress={() => handleFormatSelect(item)}
        disabled={isDownloading}
      >
        <View style={styles.formatInfo}>
          <Text style={styles.formatTitle}>
            {item.is_audio_only ? '🎵 Audio Only' : item.resolution}
            {item.format_note ? ` (${item.format_note})` : ''}
          </Text>
          <Text style={styles.formatDetails}>
            {item.ext.toUpperCase()} • {item.filesize_formatted}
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
          />
          <Text style={styles.videoTitle}>{videoInfo.info.title}</Text>
        </View>

        <View style={styles.formatsContainer}>
          <Text style={styles.sectionTitle}>Select Format</Text>
          <FlatList
            data={videoInfo.formats.audio.concat(videoInfo.formats.combined)}
            renderItem={renderFormatItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            scrollEnabled={false}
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
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.downloadButton, !selectedFormat && styles.downloadButtonDisabled]}
            onPress={handleDownload}
            disabled={!selectedFormat}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.downloadButtonText}>Download</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  previewContainer: { padding: 15 },
  thumbnail: { width: '100%', height: 200, borderRadius: 8 },
  videoTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  formatsContainer: { padding: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  formatItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 8 },
  formatItemSelected: { borderColor: '#2196F3', backgroundColor: 'rgba(33,150,243,0.1)' },
  formatInfo: { flex: 1 },
  formatTitle: { fontSize: 15 },
  formatDetails: { fontSize: 13, marginTop: 2 },
  formatSelection: { marginLeft: 10 },
  downloadContainer: { padding: 15, borderTopWidth: 1, borderColor: '#eee', backgroundColor: '#fff', position: 'absolute', bottom: 0, left: 0, right: 0 },
  downloadButton: { backgroundColor: '#2196F3', borderRadius: 8, height: 50, justifyContent: 'center', alignItems: 'center' },
  downloadButtonDisabled: { backgroundColor: '#a0d1fb' },
  downloadButtonText: { color: '#fff', fontSize: 16 },
  progressContainer: { flexDirection: 'row', alignItems: 'center' },
  progressBarContainer: { flex: 1, height: 10, backgroundColor: '#f0f0f0', borderRadius: 5, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#2196F3' },
  progressText: { marginLeft: 10, width: 50, textAlign: 'center' },
});

export default PreviewScreen;
