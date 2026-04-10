# Telugu Audio Setup Guide

## How to Get Telugu Audio Working

The Text-to-Speech (TTS) feature requires Telugu language support on your system. Here's how to enable it:

### For Windows 10/11:

1. **Open Settings** → Click Start → Settings (⚙️)

2. **Go to Time & Language** → Click "Time & Language"

3. **Select Language** → Click "Language" in the left sidebar

4. **Add Telugu Language**:
   - Click "+ Add a language"
   - Search for "Telugu" (తెలుగు)
   - Select "Telugu (India)" or "తెలుగు (భారతదేశం)"
   - Click "Next" and then "Install"

5. **Install Language Pack**:
   - After adding Telugu, click on it
   - Click "Options"
   - Under "Speech", download the "Text-to-speech" pack
   - Wait for installation to complete

6. **Restart Browser** (Chrome/Edge)

### For Google Chrome (Recommended for Telugu):

Chrome has built-in voices but Telugu voice quality is best when Windows language pack is installed.

1. **Check Available Voices**:
   - Open Chrome Console (F12)
   - Type: `speechSynthesis.getVoices()`
   - Look for voices with 'te-IN' or 'Telugu'

2. **If no Telugu voice appears**:
   - Install Windows Telugu language pack (see above)
   - Restart Chrome

### For Microsoft Edge:

Edge uses Windows TTS engine, so:
1. Install Telugu language pack in Windows (steps above)
2. Restart Edge
3. Telugu TTS should work automatically

### Testing Telugu Audio:

1. **Switch to Telugu**: Click the language button (🌐) in navbar
2. **Login** to your account
3. **Go to Schemes page** (పథకాలు)
4. **Click "వినండి"** (Listen) on any scheme
5. **Check Console** (F12) to see which voice is being used

### Troubleshooting:

**Problem**: Audio plays but in robotic English

**Solution**: 
- Telugu language pack not installed
- Install Telugu from Windows Settings
- Restart browser

**Problem**: No audio at all

**Solution**:
- Check browser console (F12) for errors
- Ensure speakers/volume are on
- Try Chrome or Edge (best Telugu support)

**Problem**: Audio is too fast/unclear

**Solution**:
- Already set to 0.85 speed for clarity
- You can adjust in the code if needed

### Verification:

Run this in Chrome Console to check Telugu voice:
```javascript
speechSynthesis.getVoices().filter(v => v.lang.includes('te'))
```

If it returns voices, Telugu TTS is ready! If empty array, install language pack.

### Alternative - Google Cloud Text-to-Speech:

If Windows TTS doesn't work well, we can integrate Google Cloud TTS API which has excellent Telugu support. Let me know if you want me to implement this!

## Current Implementation:

✅ Detects Telugu language automatically
✅ Searches for Telugu voice (te-IN)
✅ Falls back to system default if Telugu voice not found
✅ Shows notification if Telugu voice unavailable
✅ Logs voice information to console for debugging

The code is ready - you just need to install Telugu language support on your system! 🎉
