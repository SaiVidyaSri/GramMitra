import 'dart:convert';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class ApiService {
  final String baseUrl = AppConstants.baseUrl;

  // Common headers
  Map<String, String> _getHeaders({String? token}) {
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // Handle API errors
  dynamic _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return json.decode(response.body);
    } else {
      throw Exception('API Error: ${response.statusCode} - ${response.body}');
    }
  }

  // Authentication
  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      print('🚀 API: Sending login request to: ${AppConstants.loginEndpoint}');
      print('📦 Data: email=$email');
      
      final response = await http.post(
        Uri.parse('${AppConstants.loginEndpoint}'),
        headers: _getHeaders(),
        body: json.encode({
          'email': email,
          'password': password,
        }),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Response status: ${response.statusCode}');
      print('📬 Response body: ${response.body}');
      
      return _handleResponse(response);
    } catch (e) {
      print('❌ Login API Error: $e');
      return {'success': false, 'message': e.toString()};
    }
  }

  Future<Map<String, dynamic>> signup(
    String name,
    String email,
    String password,
    String village,
  ) async {
    try {
      print('🚀 API: Sending signup request to: ${AppConstants.signupEndpoint}');
      print('📦 Data: name=$name, email=$email, village=$village');
      
      final response = await http.post(
        Uri.parse('${AppConstants.signupEndpoint}'),
        headers: _getHeaders(),
        body: json.encode({
          'name': name,
          'email': email,
          'password': password,
          'village': village,
        }),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Response status: ${response.statusCode}');
      print('📬 Response body: ${response.body}');
      
      return _handleResponse(response);
    } catch (e) {
      print('❌ API Error: $e');
      return {'success': false, 'message': e.toString()};
    }
  }

  // Grievances
  Future<List<dynamic>> getGrievances(String token) async {
    try {
      print('🚀 [API SERVICE] Fetching user grievances');
      print('🚀 [API SERVICE] URL: ${AppConstants.grievanceEndpoint}');
      print('🚀 [API SERVICE] Token: ${token.substring(0, 20)}...');
      
      final response = await http.get(
        Uri.parse('${AppConstants.grievanceEndpoint}'),
        headers: _getHeaders(token: token),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 [API SERVICE] User grievances response status: ${response.statusCode}');
      print('📬 [API SERVICE] Response body: ${response.body}');
      
      final data = _handleResponse(response);
      
      print('🔍 [API SERVICE] Parsed data type: ${data.runtimeType}');
      print('🔍 [API SERVICE] Data is List: ${data is List}');
      print('🔍 [API SERVICE] Data is Map: ${data is Map}');
      
      if (data is List) {
        print('✅ [API SERVICE] Returning list with ${data.length} items');
        return data;
      } else if (data is Map && data['grievances'] != null) {
        final grievances = data['grievances'] as List;
        print('✅ [API SERVICE] Returning grievances from map with ${grievances.length} items');
        return grievances;
      }
      print('⚠️ [API SERVICE] Returning empty list - unexpected data format');
      return data['grievances'] ?? [];
    } catch (e, stackTrace) {
      print('❌ [API SERVICE] Get grievances error: $e');
      print('❌ [API SERVICE] Stack trace: $stackTrace');
      throw Exception('Failed to fetch grievances: $e');
    }
  }

  Future<Map<String, dynamic>> getGrievanceById(String id, String token) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConstants.grievanceEndpoint}/$id'),
        headers: _getHeaders(token: token),
      );
      return _handleResponse(response);
    } catch (e) {
      throw Exception('Failed to fetch grievance: $e');
    }
  }

  Future<Map<String, dynamic>> createGrievance(
    Map<String, dynamic> grievanceData,
    String token,
  ) async {
    try {
      print('🚀 API: Sending grievance creation request to: ${AppConstants.grievanceEndpoint}');
      print('📦 Token: ${token.isNotEmpty ? 'Present' : 'Missing'}');
      print('📦 Data keys: ${grievanceData.keys.toList()}');
      
      final response = await http.post(
        Uri.parse('${AppConstants.grievanceEndpoint}'),
        headers: _getHeaders(token: token),
        body: json.encode(grievanceData),
      ).timeout(const Duration(seconds: 30));
      
      print('📬 Response status: ${response.statusCode}');
      print('📬 Response body: ${response.body}');
      
      return _handleResponse(response);
    } catch (e) {
      print('❌ Grievance creation API Error: $e');
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  // Schemes
  Future<List<dynamic>> getSchemes() async {
    try {
      final response = await http.get(
        Uri.parse('${AppConstants.schemesEndpoint}'),
        headers: _getHeaders(),
      );
      final data = _handleResponse(response);
      return data['schemes'] ?? [];
    } catch (e) {
      throw Exception('Failed to fetch schemes: $e');
    }
  }

  Future<Map<String, dynamic>> getSchemeById(String id) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConstants.schemesEndpoint}/$id'),
        headers: _getHeaders(),
      );
      return _handleResponse(response);
    } catch (e) {
      throw Exception('Failed to fetch scheme: $e');
    }
  }

  // Complaints
  Future<List<dynamic>> getComplaints(String token) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConstants.complaintEndpoint}'),
        headers: _getHeaders(token: token),
      );
      final data = _handleResponse(response);
      return data['complaints'] ?? [];
    } catch (e) {
      throw Exception('Failed to fetch complaints: $e');
    }
  }

  Future<Map<String, dynamic>> createComplaint(
    Map<String, dynamic> complaintData,
    String token,
  ) async {
    try {
      final response = await http.post(
        Uri.parse('${AppConstants.complaintEndpoint}'),
        headers: _getHeaders(token: token),
        body: json.encode(complaintData),
      );
      return _handleResponse(response);
    } catch (e) {
      return {'success': false, 'message': e.toString()};
    }
  }

  // Officer APIs
  Future<Map<String, dynamic>> officerLogin(String email, String password) async {
    try {
      print('🚀 API: Officer login request to: ${AppConstants.officerEndpoint}/login');
      final response = await http.post(
        Uri.parse('${AppConstants.officerEndpoint}/login'),
        headers: _getHeaders(),
        body: json.encode({
          'email': email,
          'password': password,
        }),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Officer login response: ${response.statusCode}');
      final result = _handleResponse(response);
      result['success'] = true;
      return result;
    } catch (e) {
      print('❌ Officer login error: $e');
      return {'success': false, 'message': e.toString()};
    }
  }

  // Get all grievances (for officers)
  Future<List<dynamic>> getAllGrievances(String token) async {
    try {
      print('🚀 [API SERVICE] Fetching all grievances for officer');
      print('🚀 [API SERVICE] URL: ${AppConstants.grievanceEndpoint}/all');
      print('🚀 [API SERVICE] Token: ${token.substring(0, 20)}...');
      
      final response = await http.get(
        Uri.parse('${AppConstants.grievanceEndpoint}/all'),
        headers: _getHeaders(token: token),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 [API SERVICE] All grievances response status: ${response.statusCode}');
      print('📬 [API SERVICE] Response body: ${response.body}');
      
      final data = _handleResponse(response);
      
      print('🔍 [API SERVICE] Parsed data type: ${data.runtimeType}');
      print('🔍 [API SERVICE] Data is List: ${data is List}');
      print('🔍 [API SERVICE] Data is Map: ${data is Map}');
      
      if (data is List) {
        print('✅ [API SERVICE] Returning list with ${data.length} items');
        return data;
      } else if (data is Map && data['grievances'] != null) {
        final grievances = data['grievances'] as List;
        print('✅ [API SERVICE] Returning grievances from map with ${grievances.length} items');
        return grievances;
      }
      print('⚠️ [API SERVICE] Returning empty list - unexpected data format');
      return [];
    } catch (e, stackTrace) {
      print('❌ [API SERVICE] Get all grievances error: $e');
      print('❌ [API SERVICE] Stack trace: $stackTrace');
      return [];
    }
  }

  Future<Map<String, dynamic>> getOfficerDashboard(String token) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConstants.officerEndpoint}/dashboard'),
        headers: _getHeaders(token: token),
      );
      return _handleResponse(response);
    } catch (e) {
      throw Exception('Failed to fetch dashboard: $e');
    }
  }

  Future<Map<String, dynamic>> updateGrievanceStatus(
    String id,
    String status,
    String? remarks,
    String token, {
    String? voiceNoteData,
    String? voiceNoteMimeType,
  }) async {
    try {
      final body = {
        'status': status,
        'remarks': remarks,
      };
      
      // Add voice note if provided
      if (voiceNoteData != null && voiceNoteMimeType != null) {
        body['voiceNoteData'] = voiceNoteData;
        body['voiceNoteMimeType'] = voiceNoteMimeType;
      }
      
      final response = await http.patch(
        Uri.parse('${AppConstants.grievanceEndpoint}/$id/status'),
        headers: _getHeaders(token: token),
        body: json.encode(body),
      );
      return _handleResponse(response);
    } catch (e) {
      return {'success': false, 'message': e.toString()};
    }
  }

  // Scheme Management Methods
  Future<Map<String, dynamic>> createScheme(Map<String, dynamic> schemeData, String token) async {
    try {
      print('🚀 API: Creating new scheme');
      final response = await http.post(
        Uri.parse(AppConstants.schemeEndpoint),
        headers: _getHeaders(token: token),
        body: json.encode(schemeData),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Create scheme response: ${response.statusCode}');
      return _handleResponse(response);
    } catch (e) {
      print('❌ Create scheme error: $e');
      throw Exception('Failed to create scheme: $e');
    }
  }

  Future<Map<String, dynamic>> updateScheme(String schemeId, Map<String, dynamic> schemeData, String token) async {
    try {
      print('🚀 API: Updating scheme $schemeId');
      final response = await http.put(
        Uri.parse('${AppConstants.schemeEndpoint}/$schemeId'),
        headers: _getHeaders(token: token),
        body: json.encode(schemeData),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Update scheme response: ${response.statusCode}');
      return _handleResponse(response);
    } catch (e) {
      print('❌ Update scheme error: $e');
      throw Exception('Failed to update scheme: $e');
    }
  }

  Future<void> deleteScheme(String schemeId, String token) async {
    try {
      print('🚀 API: Deleting scheme $schemeId');
      final response = await http.delete(
        Uri.parse('${AppConstants.schemeEndpoint}/$schemeId'),
        headers: _getHeaders(token: token),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Delete scheme response: ${response.statusCode}');
      _handleResponse(response);
    } catch (e) {
      print('❌ Delete scheme error: $e');
      throw Exception('Failed to delete scheme: $e');
    }
  }

  // User Management Methods
  Future<List<dynamic>> getAllUsers(String token) async {
    try {
      print('🚀 API: Fetching all users');
      final response = await http.get(
        Uri.parse('${AppConstants.authEndpoint}/users'),
        headers: _getHeaders(token: token),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 All users response: ${response.statusCode}');
      final data = _handleResponse(response);
      return data['users'] ?? data as List;
    } catch (e) {
      print('❌ Get all users error: $e');
      return [];
    }
  }

  Future<Map<String, dynamic>> updateUser(String userId, Map<String, dynamic> userData, String token) async {
    try {
      print('🚀 API: Updating user $userId');
      final response = await http.put(
        Uri.parse('${AppConstants.authEndpoint}/users/$userId'),
        headers: _getHeaders(token: token),
        body: json.encode(userData),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Update user response: ${response.statusCode}');
      return _handleResponse(response);
    } catch (e) {
      print('❌ Update user error: $e');
      throw Exception('Failed to update user: $e');
    }
  }

  Future<void> deleteUser(String userId, String token) async {
    try {
      print('🚀 API: Deleting user $userId');
      final response = await http.delete(
        Uri.parse('${AppConstants.authEndpoint}/users/$userId'),
        headers: _getHeaders(token: token),
      ).timeout(const Duration(seconds: 10));
      
      print('📬 Delete user response: ${response.statusCode}');
      _handleResponse(response);
    } catch (e) {
      print('❌ Delete user error: $e');
      throw Exception('Failed to delete user: $e');
    }
  }
}
