// Re-export real screens for backwards compatibility
export 'ai/ai_chat_screen.dart';
export 'officer/officer_login_screen.dart';
export 'officer/officer_dashboard_screen.dart';
export 'profile/profile_screen.dart' show ProfileScreen;

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/language_provider.dart';

// Voice Test Screen
class VoiceTestScreen extends StatelessWidget {
  const VoiceTestScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    return Scaffold(
      appBar: AppBar(title: const Text('Voice Test')),
      body: Center(child: Text('Voice Test - Coming Soon')),
    );
  }
}

// Create Complaint Screen
class CreateComplaintScreen extends StatelessWidget {
  const CreateComplaintScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    return Scaffold(
      appBar: AppBar(title: Text(languageProvider.t('complaints'))),
      body: Center(child: Text('${languageProvider.t('complaints')} - Coming Soon')),
    );
  }
}

// Settings Screen
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    return Scaffold(
      appBar: AppBar(title: Text(languageProvider.t('settings'))),
      body: Center(child: Text('${languageProvider.t('settings')} - Coming Soon')),
    );
  }
}

// Notifications Screen
class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    return Scaffold(
      appBar: AppBar(title: Text(languageProvider.t('notifications'))),
      body: Center(child: Text('${languageProvider.t('notifications')} - Coming Soon')),
    );
  }
}

// Not Found Screen
class NotFoundScreen extends StatelessWidget {
  const NotFoundScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('404')),
      body: const Center(child: Text('Page Not Found')),
    );
  }
}
