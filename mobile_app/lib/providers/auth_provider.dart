import 'package:flutter/material.dart';
import 'package:hive/hive.dart';
import '../services/api_service.dart';
import '../models/user_model.dart';
import '../utils/constants.dart';

class AuthProvider with ChangeNotifier {
  User? _user;
  String? _token;
  bool _isAuthenticated = false;
  bool _isLoading = false;
  String? _error;
  late Box _userDataBox;

  final ApiService _apiService = ApiService();

  AuthProvider() {
    _loadUserData();
  }

  // Getters
  User? get user => _user;
  String? get token => _token;
  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> _loadUserData() async {
    _userDataBox = await Hive.openBox('user_data');
    _token = _userDataBox.get(AppConstants.tokenKey);
    final userData = _userDataBox.get(AppConstants.userKey);

    if (_token != null && userData != null) {
      _user = User.fromJson(Map<String, dynamic>.from(userData));
      _isAuthenticated = true;
      notifyListeners();
    }
  }

  Future<bool> login(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _apiService.login(email, password);

      if (response['success']) {
        _token = response['token'];
        _user = User.fromJson(response['user']);
        _isAuthenticated = true;

        // Save to local storage
        await _userDataBox.put(AppConstants.tokenKey, _token);
        await _userDataBox.put(AppConstants.userKey, response['user']);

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

  Future<bool> signup(String name, String email, String password, String village) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _apiService.signup(name, email, password, village);

      if (response['success']) {
        _token = response['token'];
        _user = User.fromJson(response['user']);
        _isAuthenticated = true;

        // Save to local storage
        await _userDataBox.put(AppConstants.tokenKey, _token);
        await _userDataBox.put(AppConstants.userKey, response['user']);

        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _error = response['message'] ?? 'Signup failed';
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

  Future<void> logout() async {
    _user = null;
    _token = null;
    _isAuthenticated = false;

    // Clear local storage
    await _userDataBox.delete(AppConstants.tokenKey);
    await _userDataBox.delete(AppConstants.userKey);

    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}
