// mobile/src/screens/OnboardingScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppIntroSlider from 'react-native-app-intro-slider';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OnboardingScreen = ({ navigation }) => {
  const slides = [
    {
      key: 'slide1',
      title: 'Welcome to Video Downloader!',
      text: 'Download videos from your favorite platforms with ease.',
      icon: 'cloud-download-outline',
      backgroundColor: '#2196F3', // Blue
    },
    {
      key: 'slide2',
      title: 'Easy to Use',
      text: 'Simply copy the video link and paste it into the app.',
      icon: 'copy-outline',
      backgroundColor: '#9C27B0', // Changed to Purple
    },
    {
      key: 'slide3',
      title: 'Fast and Reliable',
      text: 'Download videos quickly and without any hassle.',
      icon: 'speedometer-outline',
      backgroundColor: '#FF9800', // Orange
    },
  ];

  const renderItem = ({ item }) => (
    <View style={[styles.slide, { backgroundColor: item.backgroundColor }]}>
      <Ionicons name={item.icon} size={80} color="#fff" />
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.text}>{item.text}</Text>
    </View>
  );

  const handleDone = async () => {
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      navigation.replace('MainTabs'); // Prevent going back
    } catch (e) {
      console.log('Error saving onboarding state:', e);
    }
  };

  return (
    <AppIntroSlider
      data={slides}
      renderItem={renderItem}
      onDone={handleDone}
      showSkipButton={true}
      renderNextButton={() => (
        <Ionicons name="arrow-forward-circle" size={28} color="#fff" />
      )}
      renderSkipButton={() => (
        <Ionicons name="close-circle" size={28} color="#fff" />
      )}
      renderDoneButton={() => (
        <Ionicons name="checkmark-circle" size={28} color="#fff" />
      )}
      activeDotStyle={{ backgroundColor: '#fff' }}
    />
  );
};

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#fff',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default OnboardingScreen;
