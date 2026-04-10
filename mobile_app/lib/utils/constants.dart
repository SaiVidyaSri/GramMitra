class AppConstants {
  // API Configuration
  // Use 10.0.2.2 for Android emulator (maps to host's localhost)
  // Use your computer's IP address for physical devices
  static const String baseUrl = 'http://192.168.1.5:5000';
  static const String apiVersion = '/api';
  
  // API Endpoints
  static const String loginEndpoint = '$baseUrl$apiVersion/auth/login';
  static const String signupEndpoint = '$baseUrl$apiVersion/auth/signup';
  static const String grievanceEndpoint = '$baseUrl$apiVersion/grievances';
  static const String schemesEndpoint = '$baseUrl$apiVersion/schemes';
  static const String schemeEndpoint = '$baseUrl$apiVersion/schemes';
  static const String authEndpoint = '$baseUrl$apiVersion/auth';
  static const String officerEndpoint = '$baseUrl$apiVersion/officers';
  static const String complaintEndpoint = '$baseUrl$apiVersion/complaints';
  
  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String userKey = 'user_data';
  static const String languageKey = 'selected_language';
  static const String themeKey = 'theme_mode';
  
  // App Configuration
  static const String appName = 'GramMitra';
  static const String appVersion = '1.0.0';
  
  // Grievance Categories
  static const List<String> grievanceCategories = [
    'infrastructure',
    'water',
    'electricity',
    'sanitation',
    'other',
  ];
  
  // Complaint Categories
  static const List<String> complaintCategories = [
    'road',
    'water',
    'electricity',
    'sanitation',
    'health',
    'education',
    'other',
  ];
  
  // Status Types
  static const List<String> statusTypes = [
    'pending',
    'in-progress',
    'resolved',
    'rejected',
  ];
  
  // Priority Levels
  static const List<String> priorityLevels = [
    'low',
    'medium',
    'high',
    'critical',
  ];
  
  // Supported Languages
  static const List<String> supportedLanguages = ['en', 'te'];
  
  // TTS Settings
  static const double defaultTTSRate = 0.5;
  static const double defaultTTSPitch = 1.0;
  static const double defaultTTSVolume = 1.0;
  
  // Recording Settings
  static const int maxRecordingDuration = 300; // 5 minutes in seconds
  static const int minRecordingDuration = 1; // 1 second
  
  // File Upload Settings
  static const int maxFileSize = 10 * 1024 * 1024; // 10MB
  static const List<String> allowedImageExtensions = ['jpg', 'jpeg', 'png'];
  static const List<String> allowedAudioExtensions = ['mp3', 'wav', 'm4a', 'aac'];
}
