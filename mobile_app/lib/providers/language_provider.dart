import 'package:flutter/material.dart';
import 'package:hive/hive.dart';
import '../utils/constants.dart';
import '../utils/translations.dart';

class LanguageProvider with ChangeNotifier {
  String _currentLanguage = 'en';
  late Box _settingsBox;

  LanguageProvider() {
    _loadLanguage();
  }

  String get currentLanguage => _currentLanguage;

  Future<void> _loadLanguage() async {
    _settingsBox = await Hive.openBox('settings');
    _currentLanguage = _settingsBox.get(AppConstants.languageKey, defaultValue: 'en');
    notifyListeners();
  }

  Future<void> setLanguage(String languageCode) async {
    if (AppConstants.supportedLanguages.contains(languageCode)) {
      _currentLanguage = languageCode;
      await _settingsBox.put(AppConstants.languageKey, languageCode);
      notifyListeners();
    }
  }

  void toggleLanguage() {
    final newLanguage = _currentLanguage == 'en' ? 'te' : 'en';
    setLanguage(newLanguage);
  }

  String translate(String key) {
    return AppTranslations.translate(key, _currentLanguage);
  }

  // Short alias for translate
  String t(String key) {
    return translate(key);
  }
}
