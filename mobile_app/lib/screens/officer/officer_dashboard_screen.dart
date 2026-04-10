import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/officer_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../utils/app_router.dart';
import '../../models/grievance_model.dart';
import 'scheme_management_screen.dart';
import 'user_management_screen.dart';
import 'officer_voice_response_screen.dart';

class OfficerDashboardScreen extends StatefulWidget {
  const OfficerDashboardScreen({super.key});

  @override
  State<OfficerDashboardScreen> createState() => _OfficerDashboardScreenState();
}

class _OfficerDashboardScreenState extends State<OfficerDashboardScreen> {
  final ApiService _apiService = ApiService();
  List<Grievance> _grievances = [];
  bool _isLoading = true;
  String _filter = 'all'; // all, pending, in-progress, resolved

  @override
  void initState() {
    super.initState();
    _loadGrievances();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      ttsProvider.speak(
        'Officer Dashboard. View and manage grievances.',
        language: 'en',
      );
    });
  }

  Future<void> _loadGrievances() async {
    setState(() => _isLoading = true);
    try {
      final officerProvider = context.read<OfficerProvider>();
      print('🔍 [OFFICER DASHBOARD] Loading grievances with token: ${officerProvider.token?.substring(0, 20)}...');
      
      final response = await _apiService.getAllGrievances(
        officerProvider.token ?? '',
      );
      
      print('🔍 [OFFICER DASHBOARD] Response type: ${response.runtimeType}');
      print('🔍 [OFFICER DASHBOARD] Response is List: ${response is List}');
      
      if (response is List) {
        print('🔍 [OFFICER DASHBOARD] Response length: ${response.length}');
        print('🔍 [OFFICER DASHBOARD] First item (if any): ${response.isNotEmpty ? response.first : "empty"}');
        
        final grievancesList = response
            .map((json) {
              try {
                return Grievance.fromJson(json);
              } catch (e) {
                print('❌ [OFFICER DASHBOARD] Error parsing grievance: $e');
                print('❌ [OFFICER DASHBOARD] Problematic JSON: $json');
                return null;
              }
            })
            .whereType<Grievance>()
            .toList();
            
        print('✅ [OFFICER DASHBOARD] Successfully parsed ${grievancesList.length} grievances');
        
        setState(() {
          _grievances = grievancesList;
          _isLoading = false;
        });
      } else {
        print('❌ [OFFICER DASHBOARD] Response is not a List: $response');
        setState(() => _isLoading = false);
      }
    } catch (e, stackTrace) {
      print('❌ [OFFICER DASHBOARD] Error loading grievances: $e');
      print('❌ [OFFICER DASHBOARD] Stack trace: $stackTrace');
      setState(() => _isLoading = false);
    }
  }

  List<Grievance> get filteredGrievances {
    if (_filter == 'all') return _grievances;
    return _grievances.where((g) => g.status == _filter).toList();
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
    final officerProvider = context.watch<OfficerProvider>();
    final languageProvider = context.watch<LanguageProvider>();
    final ttsProvider = context.watch<TTSProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Officer Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadGrievances,
          ),
          PopupMenuButton<String>(
            icon: const Icon(Icons.account_circle),
            onSelected: (value) {
              if (value == 'logout') {
                _handleLogout();
              }
            },
            itemBuilder: (context) => [
              PopupMenuItem(
                enabled: false,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      officerProvider.officer?['name'] ?? '',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    Text(
                      officerProvider.officer?['role'] ?? '',
                      style: const TextStyle(fontSize: 12),
                    ),
                  ],
                ),
              ),
              const PopupMenuItem(
                value: 'logout',
                child: Text('Logout'),
              ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Stats Cards
          Container(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Expanded(
                  child: _buildStatCard(
                    'Total',
                    _grievances.length.toString(),
                    Colors.blue,
                    Icons.list,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildStatCard(
                    'Pending',
                    _grievances.where((g) => g.status == 'pending').length.toString(),
                    Colors.orange,
                    Icons.pending,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildStatCard(
                    'In Progress',
                    _grievances.where((g) => g.status == 'in-progress').length.toString(),
                    Colors.blue,
                    Icons.sync,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildStatCard(
                    'Resolved',
                    _grievances.where((g) => g.status == 'resolved').length.toString(),
                    Colors.green,
                    Icons.check_circle,
                  ),
                ),
              ],
            ),
          ),

          // Filter Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                _buildFilterChip('all', 'All'),
                _buildFilterChip('pending', 'Pending'),
                _buildFilterChip('in-progress', 'In Progress'),
                _buildFilterChip('resolved', 'Resolved'),
                _buildFilterChip('rejected', 'Rejected'),
              ],
            ),
          ),

          // Quick Actions
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const SchemeManagementScreen(),
                        ),
                      );
                    },
                    icon: const Icon(Icons.policy, size: 20),
                    label: const Text('Schemes'),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const UserManagementScreen(),
                        ),
                      );
                    },
                    icon: const Icon(Icons.people, size: 20),
                    label: const Text('Users'),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 8),

          // Grievances List
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : filteredGrievances.isEmpty
                    ? Center(
                        child: Text(
                          'No grievances found',
                          style: Theme.of(context).textTheme.bodyLarge,
                        ),
                      )
                    : RefreshIndicator(
                        onRefresh: _loadGrievances,
                        child: ListView.builder(
                          itemCount: filteredGrievances.length,
                          padding: const EdgeInsets.all(16),
                          itemBuilder: (context, index) {
                            final grievance = filteredGrievances[index];
                            return _buildGrievanceCard(grievance);
                          },
                        ),
                      ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(String label, String value, Color color, IconData icon) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Icon(icon, color: color, size: 24),
            const SizedBox(height: 4),
            Text(
              value,
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
            Text(
              label,
              style: const TextStyle(fontSize: 10),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChip(String value, String label) {
    final isSelected = _filter == value;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label),
        selected: isSelected,
        onSelected: (selected) {
          setState(() {
            _filter = value;
          });
        },
      ),
    );
  }

  Widget _buildGrievanceCard(Grievance grievance) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => OfficerGrievanceDetailScreen(grievance: grievance),
            ),
          ).then((_) => _loadGrievances());
        },
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      grievance.name,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: _getStatusColor(grievance.status).withOpacity(0.2),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      grievance.status.toUpperCase(),
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: _getStatusColor(grievance.status),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                'Category: ${grievance.category}',
                style: const TextStyle(fontSize: 14, color: Colors.grey),
              ),
              const SizedBox(height: 4),
              Text(
                'Village: ${grievance.village}',
                style: const TextStyle(fontSize: 14, color: Colors.grey),
              ),
              const SizedBox(height: 8),
              Text(
                grievance.description,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  if (grievance.audioData != null)
                    const Icon(Icons.mic, size: 16, color: Colors.blue),
                  if (grievance.audioData != null) const SizedBox(width: 4),
                  if (grievance.images.isNotEmpty)
                    const Icon(Icons.photo, size: 16, color: Colors.green),
                  if (grievance.images.isNotEmpty) const SizedBox(width: 4),
                  if (grievance.location != null)
                    const Icon(Icons.location_on, size: 16, color: Colors.red),
                  const Spacer(),
                  Text(
                    _formatDate(grievance.createdAt),
                    style: const TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final diff = now.difference(date);
    if (diff.inDays > 0) {
      return '${diff.inDays}d ago';
    } else if (diff.inHours > 0) {
      return '${diff.inHours}h ago';
    } else {
      return '${diff.inMinutes}m ago';
    }
  }

  Future<void> _handleLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Are you sure you want to logout?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Logout'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      await context.read<OfficerProvider>().logout();
      if (mounted) {
        Navigator.pushReplacementNamed(context, AppRouter.officerLogin);
      }
    }
  }
}

// Officer Grievance Detail Screen with Response functionality
class OfficerGrievanceDetailScreen extends StatefulWidget {
  final Grievance grievance;

  const OfficerGrievanceDetailScreen({super.key, required this.grievance});

  @override
  State<OfficerGrievanceDetailScreen> createState() => _OfficerGrievanceDetailScreenState();
}

class _OfficerGrievanceDetailScreenState extends State<OfficerGrievanceDetailScreen> {
  final TextEditingController _responseController = TextEditingController();
  final ApiService _apiService = ApiService();
  String _selectedStatus = '';
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _selectedStatus = widget.grievance.status;
  }

  @override
  void dispose() {
    _responseController.dispose();
    super.dispose();
  }

  Future<void> _submitResponse() async {
    if (_responseController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a response')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      final officerProvider = context.read<OfficerProvider>();
      await _apiService.updateGrievanceStatus(
        widget.grievance.id,
        _selectedStatus,
        _responseController.text,
        officerProvider.token ?? '',
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Response submitted successfully'),
            backgroundColor: Colors.green,
          ),
        );
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final grievance = widget.grievance;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Grievance Details'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Citizen Details',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const Divider(),
                    _buildDetailRow('Name', grievance.name),
                    _buildDetailRow('Village', grievance.village),
                    _buildDetailRow('Address', '${grievance.streetAddress}, ${grievance.village}'),
                    _buildDetailRow('Pincode', grievance.pincode),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Grievance Details',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const Divider(),
                    _buildDetailRow('Category', grievance.category),
                    _buildDetailRow('Status', grievance.status.toUpperCase()),
                    const SizedBox(height: 8),
                    const Text('Description:', style: TextStyle(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 4),
                    Text(grievance.description),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Update Status & Respond',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const Divider(),
                    const Text('Change Status:'),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      value: _selectedStatus,
                      decoration: const InputDecoration(
                        border: OutlineInputBorder(),
                      ),
                      items: const [
                        DropdownMenuItem(value: 'pending', child: Text('Pending')),
                        DropdownMenuItem(value: 'in-progress', child: Text('In Progress')),
                        DropdownMenuItem(value: 'resolved', child: Text('Resolved')),
                        DropdownMenuItem(value: 'rejected', child: Text('Rejected')),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedStatus = value!;
                        });
                      },
                    ),
                    const SizedBox(height: 16),
                    const Text('Officer Response:'),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _responseController,
                      decoration: const InputDecoration(
                        border: OutlineInputBorder(),
                        hintText: 'Enter your response to the citizen...',
                      ),
                      maxLines: 5,
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => OfficerVoiceResponseScreen(grievance: grievance),
                                ),
                              ).then((updated) {
                                if (updated == true) {
                                  Navigator.pop(context);
                                }
                              });
                            },
                            icon: const Icon(Icons.mic),
                            label: const Text('Voice Response'),
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.all(16),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton.icon(
                            onPressed: _isSubmitting ? null : _submitResponse,
                            icon: const Icon(Icons.send),
                            label: const Text('Text Response'),
                            style: ElevatedButton.styleFrom(
                              padding: const EdgeInsets.all(16),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              '$label:',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
}
