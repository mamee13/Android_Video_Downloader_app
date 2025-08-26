import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Share,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDownloadedFiles, deleteDownloadedFile, getFileInfo } from '../utils/fileManager';

const DownloadsScreen = () => {
  const [downloads, setDownloads] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Load downloaded files
  const loadDownloads = async () => {
    try {
      setRefreshing(true);
      const files = await getDownloadedFiles();
      setDownloads(files);
    } catch (error) {
      console.error('Error loading downloads:', error);
      Alert.alert('Error', 'Failed to load downloaded files');
    } finally {
      setRefreshing(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadDownloads();
  }, []);

  // Handle file deletion
  const handleDelete = async (fileId) => {
    Alert.alert(
      'Delete File',
      'Are you sure you want to delete this file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDownloadedFile(fileId);
              // Refresh the list
              loadDownloads();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete file');
            }
          },
        },
      ]
    );
  };

  // Handle file sharing
  const handleShare = async (file) => {
    try {
      await Share.share({
        title: file.filename,
        url: file.uri,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share file');
    }
  };

  // Handle file playback
  const handlePlay = (file) => {
    // Implementation will depend on the file type and available players
    Alert.alert('Play', `Playing ${file.filename}`);
    // In a real app, you would open the file with an appropriate player
  };

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="cloud-download-outline" size={80} color="#ddd" />
      <Text style={styles.emptyTitle}>No Downloads Yet</Text>
      <Text style={styles.emptyText}>
        Downloaded videos will appear here
      </Text>
    </View>
  );

  // Render download item
  const renderDownloadItem = ({ item }) => (
    <View style={styles.downloadItem}>
      <Image 
        source={{ uri: item.thumbnail || 'https://via.placeholder.com/120x80' }} 
        style={styles.thumbnail} 
      />
      
      <View style={styles.fileInfo}>
        <Text style={styles.fileName} numberOfLines={2}>
          {item.filename}
        </Text>
        <Text style={styles.fileDetails}>
          {item.size_formatted} • {item.date_formatted}
        </Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => handlePlay(item)}
        >
          <Ionicons name="play-circle-outline" size={24} color="#2196F3" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => handleShare(item)}
        >
          <Ionicons name="share-social-outline" size={22} color="#4CAF50" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={22} color="#FF5252" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={downloads}
        renderItem={renderDownloadItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={loadDownloads}
            colors={['#2196F3']}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    flexGrow: 1,
    padding: 15,
  },
  downloadItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  thumbnail: {
    width: 80,
    height: 60,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
  },
  fileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  fileDetails: {
    fontSize: 13,
    color: '#666',
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default DownloadsScreen;