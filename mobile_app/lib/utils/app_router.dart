import 'package:flutter/material.dart';
import '../screens/splash_screen.dart';
import '../screens/onboarding_screen.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/signup_screen.dart';
import '../screens/home/home_screen.dart';
import '../screens/dashboard/dashboard_screen.dart';
import '../screens/schemes/schemes_screen.dart';
import '../screens/schemes/scheme_detail_screen.dart';
import '../screens/grievances/grievances_screen.dart';
import '../screens/grievances/grievance_detail_screen.dart';
import '../screens/grievances/create_grievance_screen.dart';
import '../screens/placeholder_screens.dart';

class AppRouter {
  // Route Names
  static const String splash = '/';
  static const String onboarding = '/onboarding';
  static const String login = '/login';
  static const String signup = '/signup';
  static const String home = '/home';
  static const String dashboard = '/dashboard';
  static const String schemes = '/schemes';
  static const String schemeDetail = '/scheme-detail';
  static const String grievances = '/grievances';
  static const String grievanceDetail = '/grievance-detail';
  static const String createGrievance = '/create-grievance';
  static const String createComplaint = '/create-complaint';
  static const String profile = '/profile';
  static const String settings = '/settings';
  static const String aiChat = '/ai-chat';
  static const String voiceTest = '/voice-test';
  static const String officerLogin = '/officer-login';
  static const String officerDashboard = '/officer-dashboard';
  static const String notifications = '/notifications';
  
  // Generate Route
  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case splash:
        return MaterialPageRoute(
          builder: (_) => const SplashScreen(),
        );
      
      case onboarding:
        return MaterialPageRoute(
          builder: (_) => const OnboardingScreen(),
        );
      
      case login:
        return MaterialPageRoute(
          builder: (_) => const LoginScreen(),
        );
      
      case signup:
        return MaterialPageRoute(
          builder: (_) => const SignupScreen(),
        );
      
      case home:
        return MaterialPageRoute(
          builder: (_) => const HomeScreen(),
        );
      
      case dashboard:
        return MaterialPageRoute(
          builder: (_) => const DashboardScreen(),
        );
      
      case schemes:
        return MaterialPageRoute(
          builder: (_) => const SchemesScreen(),
        );
      
      case schemeDetail:
        final schemeId = settings.arguments as String;
        return MaterialPageRoute(
          builder: (_) => SchemeDetailScreen(schemeId: schemeId),
        );
      
      case grievances:
        return MaterialPageRoute(
          builder: (_) => const GrievancesScreen(),
        );
      
      case grievanceDetail:
        final grievanceId = settings.arguments as String;
        return MaterialPageRoute(
          builder: (_) => GrievanceDetailScreen(grievanceId: grievanceId),
        );
      
      case createGrievance:
        return MaterialPageRoute(
          builder: (_) => const CreateGrievanceScreen(),
        );
      
      case createComplaint:
        return MaterialPageRoute(
          builder: (_) => const CreateComplaintScreen(),
        );
      
      case profile:
        return MaterialPageRoute(
          builder: (_) => const ProfileScreen(),
        );
      
      case AppRouter.settings:
        return MaterialPageRoute(
          builder: (_) => const SettingsScreen(),
        );
      
      case aiChat:
        return MaterialPageRoute(
          builder: (_) => const AIChatScreen(),
        );
      
      case voiceTest:
        return MaterialPageRoute(
          builder: (_) => const VoiceTestScreen(),
        );
      
      case officerLogin:
        return MaterialPageRoute(
          builder: (_) => const OfficerLoginScreen(),
        );
      
      case officerDashboard:
        return MaterialPageRoute(
          builder: (_) => const OfficerDashboardScreen(),
        );
      
      case notifications:
        return MaterialPageRoute(
          builder: (_) => const NotificationsScreen(),
        );
      
      default:
        return MaterialPageRoute(
          builder: (_) => const NotFoundScreen(),
        );
    }
  }
}
