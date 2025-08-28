import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { validateVideoUrl } from '../utils/urlValidator';
import { fetchVideoInfo } from '../api/videoApi';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle URL submission
  const handleSubmit = async () => {
    // Reset states
    setError(null);
    
    // Validate URL
    const validation = validateVideoUrl(url);
    if (!validation.isValid) {
      setError(validation.message);
      return;
    }
    
    // Show loading indicator
    setLoading(true);
    
    try {
      // Fetch video information
      const videoInfo = await fetchVideoInfo(url);
      
      // Navigate to preview screen with video info
      navigation.navigate('Preview', { videoInfo, url });
    } catch (error) {
      setError(error.message || 'Failed to fetch video information');
    } finally {
      setLoading(false);
    }
  };

  // Clear input and error
  const handleClear = () => {
    setUrl('');
    setError(null);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Ionicons name="cloud-download-outline" size={80} color="#2196F3" />
          <Text style={styles.title}>Tiktok Video Downloader</Text>
          <Text style={styles.subtitle}>Download videos from TikTok without any Watermark</Text>
        </View>
        
        <View style={styles.inputContainer}>
          <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
            <TextInput
              style={styles.input}
              placeholder="Paste video link here..."
              placeholderTextColor="#999"
              value={url}
              onChangeText={setUrl}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {url.length > 0 && (
              <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          
          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}
          
          <TouchableOpacity
            style={[styles.button, (!url || loading) && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!url || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="search-outline" size={20} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Get Video Info</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.legalText}>
            Download only if you own rights to this content.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
  },
  inputWrapperError: {
    borderColor: '#ff6b6b',
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 5,
  },
  errorText: {
    color: '#ff6b6b',
    marginTop: 5,
    marginLeft: 5,
  },
  button: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  buttonDisabled: {
    backgroundColor: '#a0d1fb',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  legalText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});

export default HomeScreen;