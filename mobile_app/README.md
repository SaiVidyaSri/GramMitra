# GramMitra Mobile App (Flutter)

A mobile application version of GramMitra - Rural Governance Platform with Telugu/English support and voice features for uneducated rural populations.

## 📱 Features

- ✅ **Bilingual Support**: Easy Telugu/English toggle
- ✅ **Voice Features**: Text-to-speech on every screen with automatic voice readout
- ✅ **Simple UI**: Designed for uneducated users
- ✅ **Authentication**: User login and signup
- ✅ **Government Schemes**: Browse and learn about schemes with voice support
- ✅ **Grievance System**: Create and track grievances with:
  - Voice recording
  - Photo capture
  - Location detection
  - Multi-language descriptions
- ✅ **AI Assistant**: Chatbot for help and guidance
- ✅ **Officer Dashboard**: For government officials
- ✅ **Offline Support**: Local data caching with Hive

## 🚀 Getting Started

### Prerequisites

1. **Flutter SDK**: Install Flutter 3.x or higher
   - Download from: https://flutter.dev/docs/get-started/install
   
2. **Android Studio** or **VS Code** with Flutter extensions

3. **Android Device** or **Emulator** for testing

4. **Backend Server**: Ensure the GramMitra backend is running
   - Located in `../backend` folder
   - Default URL: `http://localhost:5000`

### Installation Steps

1. **Clone the repository** (if not already done):
   ```bash
   cd mobile_app
   ```

2. **Install dependencies**:
   ```bash
   flutter pub get
   ```

3. **Update API Configuration**:
   - Open `lib/utils/constants.dart`
   - Update the `baseUrl` to your backend server URL:
     ```dart
     static const String baseUrl = 'http://your-server-ip:5000';
     ```
   - For local testing on emulator, use `http://10.0.2.2:5000`
   - For local testing on physical device, use your computer's IP address

4. **Configure Permissions** (already set in this project):
   - Android: `android/app/src/main/AndroidManifest.xml`
   - iOS: `ios/Runner/Info.plist`

5. **Run the app**:
   ```bash
   flutter run
   ```

## 📁 Project Structure

```
mobile_app/
├── lib/
│   ├── main.dart                  # App entry point
│   ├── models/                    # Data models
│   │   ├── user_model.dart
│   │   ├── grievance_model.dart
│   │   └── scheme_model.dart
│   ├── providers/                 # State management
│   │   ├── auth_provider.dart
│   │   ├── language_provider.dart
│   │   ├── tts_provider.dart
│   │   └── theme_provider.dart
│   ├── screens/                   # UI screens
│   │   ├── splash_screen.dart
│   │   ├── onboarding_screen.dart
│   │   ├── auth/                 # Login, Signup
│   │   ├── home/                 # Home screen
│   │   ├── schemes/              # Schemes list and detail
│   │   ├── grievances/           # Grievances CRUD
│   │   └── placeholder_screens.dart
│   ├── services/                  # API services
│   │   └── api_service.dart
│   ├── utils/                     # Utilities
│   │   ├── constants.dart
│   │   ├── translations.dart
│   │   ├── app_theme.dart
│   │   └── app_router.dart
│   └── widgets/                   # Reusable widgets
│       └── voice_button.dart
├── android/                       # Android configuration
├── ios/                          # iOS configuration
├── pubspec.yaml                  # Dependencies
└── README.md                     # This file
```

## 🎯 Key Features Details

### 1. Voice Support (Text-to-Speech)
- Auto-plays on screen entry
- Manual play/stop controls on every screen
- Supports both Telugu and English
- Adjustable speech rate
- Voice button available in all screens

### 2. Language Toggle
- Easy switch between English and Telugu
- Persistent selection (saved in local storage)
- All content translated including:
  - UI labels
  - Government schemes
  - Grievance categories
  - Status messages

### 3. Grievance Creation
- Multi-step form with validation
- Voice recording for description
- Camera integration for photos
- GPS location detection
- Support for Telugu and English descriptions

### 4. Schemes Information
- Comprehensive list of government schemes
- Voice readout for each scheme
- Detailed information:
  - Benefits
  - Eligibility criteria
  - How to apply
  - Required documents

## 🔧 Configuration

### Update Backend URL

Edit `lib/utils/constants.dart`:

```dart
class AppConstants {
  // For Android Emulator
  static const String baseUrl = 'http://10.0.2.2:5000';
  
  // For Physical Device (use your computer's IP)
  // static const String baseUrl = 'http://192.168.1.100:5000';
  
  // For Production
  // static const String baseUrl = 'https://your-domain.com';
}
```

### Permissions Required

The app requests these permissions:
- **Camera**: For capturing grievance photos
- **Microphone**: For voice recording
- **Location**: For detect location in grievances
- **Storage**: For saving audio/images

## 📱 Building for Release

### Android APK

```bash
flutter build apk --release
```

APK will be available at: `build/app/outputs/flutter-apk/app-release.apk`

### Android App Bundle (for Google Play)

```bash
flutter build appbundle --release
```

### iOS (requires Mac)

```bash
flutter build ios --release
```

## 🌐 Telugu Font Support

Telugu fonts are included for proper text rendering:
- Font family: Noto Sans Telugu
- Located in `assets/fonts/` (you'll need to add these)
- Configured in `pubspec.yaml`

To add Telugu fonts:
1. Download Noto Sans Telugu from Google Fonts
2. Create `assets/fonts/` directory
3. Add font files
4. Already configured in `pubspec.yaml`

## 🛠️ Development

### Run in Debug Mode

```bash
flutter run
```

### Hot Reload

Press `r` in the terminal while app is running

### Full Restart

Press `R` in the terminal

### Check for Issues

```bash
flutter doctor
```

## 📚 Dependencies

Key packages used:
- **provider**: State management
- **http/dio**: API communication
- **hive**: Local storage
- **flutter_tts**: Text-to-speech
- **speech_to_text**: Voice input
- **record**: Audio recording
- **image_picker**: Camera/gallery
- **geolocator**: GPS location
- **permission_handler**: Permissions
- **audioplayers**: Audio playback

## 🔐 Security Notes

1. **API Keys**: Never commit API keys or sensitive data
2. **Token Storage**: User tokens are stored securely in Hive
3. **HTTP**: Use HTTPS in production
4. **Permissions**: Only requested when needed

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if backend server is running
   - Verify the baseUrl in constants.dart
   - For emulator, use `10.0.2.2` instead of `localhost`
   - For device, ensure both are on same network

2. **Voice Not Working**
   - Check if TTS is enabled in device settings
   - Ensure microphone permission is granted
   - Install Telugu language pack on device

3. **Build Errors**
   - Run `flutter clean`
   - Run `flutter pub get`
   - Check Flutter version: `flutter --version`

4. **Permission Denied**
   - Check AndroidManifest.xml for permissions
   - Grant permissions manually in device settings

## 📖 Usage Guide for Uneducated Users

### For End Users:

1. **Open App**: Tap the GramMitra icon
2. **Language**: Choose Telugu or English (తెలుగు/English button)
3. **Listen**: Every screen reads text automatically
4. **Create Grievance**: 
   - Tap big + button
   - Select problem type
   - Record voice by tapping mic button
   - Take photo by tapping camera button
   - Submit

### For Field Workers:

1. Help villagers install the app
2. Guide them through first-time setup
3. Show language toggle feature
4. Demonstrate voice recording
5. Explain status tracking

## 🚀 Future Enhancements

- [ ] Offline mode with sync
- [ ] Push notifications
- [ ] Video recording support
- [ ] Multiple language support (Hindi, etc.)
- [ ] Biometric authentication
- [ ] Dark mode optimization
- [ ] Enhanced AI chatbot with local knowledge

## 📞 Support

For help or issues:
- Email: support@grammitra.com
- Phone: 1800-XXX-XXXX

## 📄 License

Copyright © 2024 GramMitra. All rights reserved.

## 👥 Contributing

This is a government project. For contributions, contact the development team.

---

**Note**: This mobile app connects to the same backend as the web version located in `../backend`. Ensure the backend server is running before using the app.

## Testing Accounts

For testing purposes:

**Regular User:**
- Email: user@test.com
- Password: test123

**Officer:**
- Email: officer@test.com
- Password: officer123

---

Built with ❤️ for Rural India
