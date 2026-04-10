import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/grievance_model.dart';
import '../../utils/app_router.dart';

class GrievancesScreen extends StatefulWidget {
  const GrievancesScreen({super.key});

  @override
  State<GrievancesScreen> createState() => _GrievancesScreenState();
}

class _GrievancesScreenState extends State<GrievancesScreen> {
  final ApiService _apiService = ApiService();
  List<Grievance> _grievances = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadGrievances();
    
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        languageProvider.t('myGrievances'),
        language: languageProvider.currentLanguage,
      );
    });
  }

  Future<void> _loadGrievances() async {
    final authProvider = context.read<AuthProvider>();
    if (authProvider.token == null) {
      print('❌ [USER GRIEVANCES] No auth token found');
      setState(() {
        _error = 'Not authenticated';
        _isLoading = false;
      });
      return;
    }

    print('🔍 [USER GRIEVANCES] Loading grievances with token: ${authProvider.token!.substring(0, 20)}...');
    
    try {
      final response = await _apiService.getGrievances(authProvider.token!);
      
      print('🔍 [USER GRIEVANCES] Response type: ${response.runtimeType}');
      print('🔍 [USER GRIEVANCES] Response length: ${response.length}');
      print('🔍 [USER GRIEVANCES] First item (if any): ${response.isNotEmpty ? response.first : "empty"}');
      
      final grievancesList = response.map((json) {
        try {
          return Grievance.fromJson(json);
        } catch (e) {
          print('❌ [USER GRIEVANCES] Error parsing grievance: $e');
          print('❌ [USER GRIEVANCES] Problematic JSON: $json');
          return null;
        }
      }).whereType<Grievance>().toList();
      
      print('✅ [USER GRIEVANCES] Successfully parsed ${grievancesList.length} grievances');
      
      setState(() {
        _grievances = grievancesList;
        _isLoading = false;
      });
    } catch (e, stackTrace) {
      print('❌ [USER GRIEVANCES] Error loading grievances: $e');
      print('❌ [USER GRIEVANCES] Stack trace: $stackTrace');
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'pending':
        return Colors.orange;
      case 'in-progress':
      case 'inprogress':
        return Colors.blue;
      case 'resolved':
        return Colors.green;
      case 'rejected':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('myGrievances')),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(languageProvider.t('error')),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () {
                          setState(() {
                            _isLoading = true;
                            _error = null;
                          });
                          _loadGrievances();
                        },
                        child: Text(languageProvider.t('retry')),
                      ),
                    ],
                  ),
                )
              : _grievances.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(
                            Icons.feedback_outlined,
                            size: 80,
                            color: Colors.grey,
                          ),
                          const SizedBox(height: 16),
                          Text(
                            languageProvider.t('noGrievancesYet'),
                            style: const TextStyle(
                              fontSize: 18,
                              color: Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 24),
                          ElevatedButton.icon(
                            onPressed: () {
                              Navigator.pushNamed(
                                context,
                                AppRouter.createGrievance,
                              );
                            },
                            icon: const Icon(Icons.add),
                            label: Text(languageProvider.t('createGrievance')),
                          ),
                        ],
                      ),
                    )
                  : RefreshIndicator(
                      onRefresh: () async {
                        setState(() {
                          _isLoading = true;
                          _error = null;
                        });
                        await _loadGrievances();
                      },
                      child: ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: _grievances.length,
                        itemBuilder: (context, index) {
                          final grievance = _grievances[index];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 16),
                            child: InkWell(
                              onTap: () {
                                Navigator.pushNamed(
                                  context,
                                  AppRouter.grievanceDetail,
                                  arguments: grievance.id,
                                );
                              },
                              child: Padding(
                                padding: const EdgeInsets.all(16.0),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Expanded(
                                          child: Text(
                                            languageProvider.t(grievance.category),
                                            style: const TextStyle(
                                              fontSize: 18,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 12,
                                            vertical: 6,
                                          ),
                                          decoration: BoxDecoration(
                                            color: _getStatusColor(grievance.status)
                                                .withOpacity(0.1),
                                            borderRadius: BorderRadius.circular(20),
                                            border: Border.all(
                                              color: _getStatusColor(grievance.status),
                                            ),
                                          ),
                                          child: Text(
                                            languageProvider.t(grievance.status),
                                            style: TextStyle(
                                              color: _getStatusColor(grievance.status),
                                              fontSize: 12,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 12),
                                    Text(
                                      languageProvider.currentLanguage == 'te' &&
                                              grievance.descriptionInTelugu != null
                                          ? grievance.descriptionInTelugu!
                                          : grievance.description,
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        color: Colors.grey,
                                      ),
                                    ),
                                    const SizedBox(height: 12),
                                    Row(
                                      children: [
                                        const Icon(
                                          Icons.location_on,
                                          size: 16,
                                          color: Colors.grey,
                                        ),
                                        const SizedBox(width: 4),
                                        Expanded(
                                          child: Text(
                                            '${grievance.village}, ${grievance.pincode}',
                                            style: const TextStyle(
                                              fontSize: 14,
                                              color: Colors.grey,
                                            ),
                                          ),
                                        ),
                                        const Icon(
                                          Icons.arrow_forward_ios,
                                          size: 14,
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {
          Navigator.pushNamed(context, AppRouter.createGrievance);
        },
        icon: const Icon(Icons.add),
        label: Text(languageProvider.t('createGrievance')),
      ),
    );
  }
}
