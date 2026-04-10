import 'package:flutter/material.dart';
import 'package:hive/hive.dart';
import '../services/api_service.dart';

class OfficerProvider with ChangeNotifier {
  String? _token;
  Map<String, dynamic>? _officer;
  bool _isLoading = false;
  String? _error;

  String? get token => _token;
  Map<String, dynamic>? get officer => _officer;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _token != null;

  final ApiService _apiService = ApiService();

  // Initialize from stored data
  Future<void> initialize() async {
    try {
      final box = await Hive.openBox('officer_auth');
      _token = box.get('officer_token');
      final officerData = box.get('officer_data');
      if (officerData != null) {
        _officer = Map<String, dynamic>.from(officerData);
      }
      notifyListeners();
    } catch (e) {
      print('Error initializing officer provider: $e');
    }
  }

  // Login
  Future<bool> login(String email, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _apiService.officerLogin(email, password);

      if (response['success'] == true || response['token'] != null) {
        _token = response['token'];
        _officer = {
          'id': response['_id'],
          'name': response['name'],
          'email': response['email'],
          'role': response['role'],
          'department': response['department'],
          'employeeId': response['employeeId'],
        };

        // Store in Hive
        final box = await Hive.openBox('officer_auth');
        await box.put('officer_token', _token);
        await box.put('officer_data', _officer);

        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _error = response['message'] ?? 'Login failed';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // Logout
  Future<void> logout() async {
    _token = null;
    _officer = null;
    _error = null;

    final box = await Hive.openBox('officer_auth');
    await box.clear();

    notifyListeners();
  }

  // Get Dashboard Stats
  Future<Map<String, dynamic>> getDashboardStats() async {
    try {
      if (_token == null) {
        throw Exception('Not authenticated');
      }

      final stats = await _apiService.getOfficerDashboard(_token!);
      return stats;
    } catch (e) {
      print('Error fetching dashboard stats: $e');
      return {};
    }
  }
}
