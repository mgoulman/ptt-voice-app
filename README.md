# Press-to-Talk (PTT) Voice App

A React Native application that implements a press-to-talk voice capture flow using Expo. The app records audio locally and simulates network requests to process voice input, displaying the resulting transcript.

## 🚀 Features

- Press and hold to record voice
- Real-time audio recording visualization
- Simulated network requests with configurable delays
- Support for clarification prompts
- Error handling for network and server scenarios
- Clean, intuitive UI with clear state indicators

## 📋 Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for iOS development) or Android Emulator (for Android development)
- For physical device testing: Expo Go app (available on [App Store](https://apps.apple.com/app/expo-go/id982107779) and [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent&hl=en&gl=US))

## 🛠️ Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd my-ptt-app
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

## ▶️ Running the App

### iOS Simulator
1. Make sure you have Xcode installed
2. Start the iOS simulator:
   ```bash
   npm run ios
   # or
   yarn ios
   ```

### Android Emulator
1. Make sure you have Android Studio installed with an emulator set up
2. Start the Android emulator:
   ```bash
   npm run android
   # or
   yarn android
   ```

### Web Browser
```bash
npm run web
# or
yarn web
```

### Using Expo Go (Physical Device)
1. Install Expo Go on your device
2. Start the development server:
   ```bash
   npx expo start
   ```
3. Scan the QR code with your device's camera (iOS) or the Expo Go app (Android)

## 🔄 Toggling API Scenarios

The app includes a developer menu to simulate different API responses, allowing you to test various scenarios without needing a real backend. Here's how to use it:

1. **Access Developer Menu**:
   - On a physical device: Shake the device
   - On an emulator: Press `Ctrl+M` (Windows/Linux) or `Cmd+M` (macOS)
   - Alternatively: Run `npx expo-dev-client` and use the developer menu

2. **Navigate to API Scenarios**:
   - Select "Show Developer Menu"
   - Choose "API Scenario" to view available options

### Available Scenarios:

- **Success** 
  - **Behavior**: Simulates a successful API response with a sample transcript
  - **Use Case**: Test the normal flow where the voice input is successfully processed
  - **Example Response**: `{ kind: "ok", transcript: "Added milk to the shopping list" }`

- **Clarification**
  - **Behavior**: Triggers a clarification request, simulating when the API needs more information
  - **Use Case**: Test how your app handles follow-up questions
  - **Example Response**: `{ kind: "clarification", prompt: "What time should I set the alarm for?" }`
  - **Note**: The next API call after a clarification will automatically return a success response

- **Network Error**
  - **Behavior**: Simulates a failed network request (e.g., no internet connection)
  - **Use Case**: Test error handling and offline scenarios
  - **Error Type**: `{ kind: "error", code: "NETWORK", message: "Network error. Please try again." }`

- **Server Error**
  - **Behavior**: Simulates a server-side failure (HTTP 5xx)
  - **Use Case**: Test server error handling and recovery
  - **Error Type**: `{ kind: "error", code: "SERVER", message: "Something went wrong. Please try again." }`

### Testing Tips:
- The selected scenario persists until changed or the app is reloaded
- For the best testing experience, try each scenario with different user interactions
- Check the console logs for detailed API request/response information

## 🎙️ Audio File Lifecycle

1. **Recording**:
   - Audio is recorded in AAC format (`.m4a`)
   - Files are temporarily stored in the app's cache directory
   - Each recording gets a unique filename with a timestamp

2. **Processing**:
   - After recording stops, the audio file is prepared for processing
   - The file path is passed to the Voice API service

3. **Cleanup**:
   - Successfully processed audio files are automatically removed
   - The app performs cleanup on startup to remove any stale temporary files
   - All audio files are stored in the app's cache directory and can be cleared by the system when storage is low

## 📱 Supported Platforms

- iOS 13.0+
- Android 6.0+
- Web (with limited functionality)

## 📝 Notes

- The app requires microphone permission to function
- For best results, use headphones with a built-in microphone
- Audio quality may vary depending on the device and environment

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
