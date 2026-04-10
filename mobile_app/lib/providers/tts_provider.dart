import 'package:flutter/material.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:hive/hive.dart';

class TTSProvider with ChangeNotifier {
  final FlutterTts _flutterTts = FlutterTts();
  bool _isEnabled = true;
  bool _isSpeaking = false;
  double _rate = 0.5;
  double _pitch = 1.0;
  double _volume = 1.0;
  String _currentLanguage = 'en';
  late Box _settingsBox;

  TTSProvider() {
    _initTTS();
  }

  // Getters
  bool get isEnabled => _isEnabled;
  bool get isSpeaking => _isSpeaking;
  double get rate => _rate;
  double get pitch => _pitch;
  double get volume => _volume;

  Future<void> _initTTS() async {
    _settingsBox = await Hive.openBox('settings');
    _isEnabled = _settingsBox.get('tts_enabled', defaultValue: true);
    _rate = _settingsBox.get('tts_rate', defaultValue: 0.5);
    _pitch = _settingsBox.get('tts_pitch', defaultValue: 1.0);
    _volume = _settingsBox.get('tts_volume', defaultValue: 1.0);

    await _flutterTts.setLanguage('en-US');
    await _flutterTts.setSpeechRate(_rate);
    await _flutterTts.setPitch(_pitch);
    await _flutterTts.setVolume(_volume);

    _flutterTts.setStartHandler(() {
      _isSpeaking = true;
      notifyListeners();
    });

    _flutterTts.setCompletionHandler(() {
      _isSpeaking = false;
      notifyListeners();
    });

    _flutterTts.setErrorHandler((message) {
      _isSpeaking = false;
      notifyListeners();
    });

    notifyListeners();
  }

  Future<void> speak(String text, {String? language}) async {
    if (!_isEnabled || text.isEmpty) return;

    try {
      // Set language based on text or parameter
      final lang = language ?? _currentLanguage;
      if (lang == 'te') {
        await _flutterTts.setLanguage('te-IN'); // Telugu
      } else {
        await _flutterTts.setLanguage('en-US'); // English
      }

      await _flutterTts.speak(text);
    } catch (e) {
      debugPrint('TTS Error: $e');
    }
  }

  Future<void> stop() async {
    await _flutterTts.stop();
    _isSpeaking = false;
    notifyListeners();
  }

  Future<void> pause() async {
    await _flutterTts.pause();
    _isSpeaking = false;
    notifyListeners();
  }

  Future<void> setRate(double rate) async {
    _rate = rate;
    await _flutterTts.setSpeechRate(rate);
    await _settingsBox.put('tts_rate', rate);
    notifyListeners();
  }

  Future<void> setPitch(double pitch) async {
    _pitch = pitch;
    await _flutterTts.setPitch(pitch);
    await _settingsBox.put('tts_pitch', pitch);
    notifyListeners();
  }

  Future<void> setVolume(double volume) async {
    _volume = volume;
    await _flutterTts.setVolume(volume);
    await _settingsBox.put('tts_volume', volume);
    notifyListeners();
  }

  Future<void> setEnabled(bool enabled) async {
    _isEnabled = enabled;
    await _settingsBox.put('tts_enabled', enabled);
    if (!enabled && _isSpeaking) {
      await stop();
    }
    notifyListeners();
  }

  void updateLanguage(String language) {
    _currentLanguage = language;
    notifyListeners();
  }

  @override
  void dispose() {
    _flutterTts.stop();
    super.dispose();
  }
}
