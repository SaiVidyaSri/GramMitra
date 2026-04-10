# GramMitra Mobile App - Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Prerequisites
Ensure you have Flutter installed. Check with:
```bash
flutter doctor
```

### Step 2: Navigate to Mobile App
```bash
cd mobile_app
```

### Step 3: Install Dependencies
```bash
flutter pub get
```

### Step 4: Start Backend Server
Open a new terminal and start the backend:
```bash
cd ../backend
npm install  # if not done already
npm run dev
```

### Step 5: Configure API URL

**For Android Emulator:**
- The default configuration is already set to `http://10.0.2.2:5000`
- No changes needed!

**For Physical Android Device:**
1. Find your computer's IP address
2. Open `lib/utils/constants.dart`
3. Change:
   ```dart
   static const String baseUrl = 'http://YOUR_COMPUTER_IP:5000';
   ```
   Example: `http://192.168.1.100:5000`

### Step 6: Run the App
```bash
flutter run
```

## 📱 First Time Use

1. **Language Selection**: On first screen, choose తెలుగు or English
2. **Create Account**: Tap "Sign Up" and fill details
3. **Voice Feature**: Tap the speaker icon to enable/disable voice
4. **Create Grievance**: Tap the + button on home screen

## 🎯 Key Features to Test

### Test Voice Feature
1. Go to any screen
2. Listen to automatic voice readout
3. Tap speaker icon in top-right to control

### Test Language Toggle
1. Tap language button (తెలుగు/English)
2. See all content switch language
3. Voice also switches to selected language

### Test Grievance Creation
1. Tap "+ Create Grievance" button
2. Fill in details
3. Tap microphone to record voice
4. Tap camera to add photo
5. Tap location to detect GPS
6. Submit

### Test Schemes
1. Navigate to Schemes tab
2. Browse government schemes
3. Tap speaker icon on any scheme card
4. Tap scheme to see full details

## 🐛 Quick Troubleshooting

**Problem: Cannot connect to server**
- Solution: Check if backend is running on port 5000
- For emulator: Use `http://10.0.2.2:5000`
- For device: Use computer's IP address

**Problem: Voice not working**
- Solution: Check device volume
- Solution: Grant microphone permission
- Solution: Install Telugu language pack on device

**Problem: Camera not working**
- Solution: Grant camera permission
- Solution: Restart app after granting permission

**Problem: Location not detected**
- Solution: Enable GPS on device
- Solution: Grant location permission
- Solution: Try in an open area

## 📝 Test Credentials

Try these test accounts:

**User Account:**
- Email: test@test.com
- Password: test123

OR create a new account!

## 🔥 Hot Tips

1. **Hot Reload**: Press `r` in terminal while app runs to reload without losing state
2. **Full Restart**: Press `R` for full restart
3. **View Logs**: Watch terminal for debug logs
4. **Device Selection**: Use `flutter run -d <device-id>` to select specific device

## 📞 Need Help?

Check the full README.md for detailed documentation!

## ✅ Verification Checklist

- [ ] Flutter installed and working
- [ ] Backend server running
- [ ] App running on device/emulator
- [ ] Can login/signup
- [ ] Voice working
- [ ] Language toggle working
- [ ] Can create grievance
- [ ] Can view schemes

---

Happy Testing! 🎉
