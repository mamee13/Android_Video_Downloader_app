# Android Video Downloader App

A full-stack application for downloading videos from various platforms like YouTube, TikTok, Instagram, and more. The app consists of a Node.js backend using Express and yt-dlp, and a React Native mobile app for Android.

## Project Structure

```
├── backend/             # Node.js Express backend
│   ├── src/            # Source code
│   │   ├── routes/     # API routes
│   │   └── utils/      # Utility functions
│   ├── test/           # Test files
│   └── package.json    # Backend dependencies
│
└── mobile/             # React Native mobile app
    ├── src/            # Source code
    │   ├── api/        # API client
    │   ├── assets/     # Images, fonts, etc.
    │   ├── components/ # Reusable components
    │   ├── screens/    # App screens
    │   └── utils/      # Utility functions
    ├── App.js          # Main app component
    └── package.json    # Mobile app dependencies
```

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or later)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (required for the backend)
- [React Native development environment](https://reactnative.dev/docs/environment-setup) for Android
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (for React Native development)

## Backend Setup

1. Install yt-dlp on your system:
   - For Windows: You can download the executable from [yt-dlp GitHub releases](https://github.com/yt-dlp/yt-dlp/releases)
   - For Linux/macOS: `pip install yt-dlp`

2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create a `.env` file in the backend directory (or use the existing one):
   ```
   PORT=5000
   NODE_ENV=development
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX_REQUESTS=10
   CORS_ORIGIN=*
   REQUEST_TIMEOUT_MS=60000
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

   The server will start on http://localhost:5000

## Mobile App Setup

1. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

4. Use the Expo Go app on your Android device to scan the QR code, or press 'a' to open the app in an Android emulator.

## API Endpoints

### Health Check
- **GET** `/api/health`
  - Returns the health status of the API

### Fetch Video Info
- **POST** `/api/fetch`
  - Request body: `{ "url": "https://www.youtube.com/watch?v=example" }`
  - Returns video metadata and available formats

### Resolve Download URL
- **POST** `/api/resolve`
  - Request body: `{ "url": "https://www.youtube.com/watch?v=example", "format_id": "22" }`
  - Returns a direct download URL for the specified format

## Mobile App Features

- **Home Screen**: Enter a video URL to fetch available formats
- **Preview Screen**: Select a format and download the video
- **Downloads Screen**: View, play, share, and manage downloaded videos

## Supported Platforms

- YouTube
- TikTok
- Instagram
- Facebook
- Twitter/X
- Vimeo
- Dailymotion

## Development

### Backend

- Run tests: `npm test`
- Run in development mode with auto-reload: `npm run dev`
- Run in production mode: `npm start`

### Mobile App

- Run with Expo: `npx expo start`
- Build for Android: `npx expo build:android`

## Notes

- The backend requires yt-dlp to be installed and accessible in the system PATH
- The mobile app is configured to connect to the backend at `http://10.0.2.2:5000` when running in an Android emulator
- For real devices, you'll need to update the API_BASE_URL in `mobile/src/api/videoApi.js` to point to your backend server's IP address

## License

MIT