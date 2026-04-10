import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/officer_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/scheme_model.dart';

class SchemeManagementScreen extends StatefulWidget {
  const SchemeManagementScreen({super.key});

  @override
  State<SchemeManagementScreen> createState() => _SchemeManagementScreenState();
}

class _SchemeManagementScreenState extends State<SchemeManagementScreen> {
  final ApiService _apiService = ApiService();
  List<Scheme> _schemes = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadSchemes();
    
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        'Scheme Management',
        language: languageProvider.currentLanguage,
      );
    });
  }

  Future<void> _loadSchemes() async {
    try {
      final response = await _apiService.getSchemes();
      final schemes = response.map((json) => Scheme.fromJson(json)).toList();
      setState(() {
        _schemes = schemes;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteScheme(String schemeId) async {
    final officerProvider = context.read<OfficerProvider>();
    if (officerProvider.token == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Not authenticated')),
      );
      return;
    }

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Scheme'),
        content: const Text('Are you sure you want to delete this scheme?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirmed != true) return;

    try {
      await _apiService.deleteScheme(schemeId, officerProvider.token!);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Scheme deleted successfully')),
      );
      _loadSchemes();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error deleting scheme: $e')),
      );
    }
  }

  void _showSchemeDialog({Scheme? scheme}) {
    final isEditing = scheme != null;
    final nameController = TextEditingController(text: scheme?.name ?? '');
    final descriptionController = TextEditingController(text: scheme?.description ?? '');
    final benefitController = TextEditingController(text: scheme?.benefit ?? '');
    final eligibilityController = TextEditingController(text: scheme?.eligibility ?? '');
    final documentsController = TextEditingController(text: scheme?.documents ?? '');
    final howToApplyController = TextEditingController(text: scheme?.howToApply ?? '');
    final categoryController = TextEditingController(text: scheme?.category ?? '');

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(isEditing ? 'Edit Scheme' : 'Add New Scheme'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameController,
                decoration: const InputDecoration(
                  labelText: 'Scheme Name *',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: descriptionController,
                decoration: const InputDecoration(
                  labelText: 'Description *',
                  border: OutlineInputBorder(),
                ),
                maxLines: 3,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: categoryController,
                decoration: const InputDecoration(
                  labelText: 'Category',
                  border: OutlineInputBorder(),
                  hintText: 'e.g., Agriculture, Health',
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: benefitController,
                decoration: const InputDecoration(
                  labelText: 'Benefits',
                  border: OutlineInputBorder(),
                ),
                maxLines: 2,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: eligibilityController,
                decoration: const InputDecoration(
                  labelText: 'Eligibility',
                  border: OutlineInputBorder(),
                ),
                maxLines: 2,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: documentsController,
                decoration: const InputDecoration(
                  labelText: 'Required Documents (comma-separated)',
                  border: OutlineInputBorder(),
                  hintText: 'e.g., Aadhaar Card, Ration Card',
                ),
                maxLines: 2,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: howToApplyController,
                decoration: const InputDecoration(
                  labelText: 'How to Apply',
                  border: OutlineInputBorder(),
                ),
                maxLines: 2,
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              if (nameController.text.isEmpty || descriptionController.text.isEmpty) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Name and description are required')),
                );
                return;
              }

              final officerProvider = context.read<OfficerProvider>();
              if (officerProvider.token == null) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Not authenticated')),
                );
                return;
              }

              // Convert documents string to array
              final docsList = documentsController.text.isNotEmpty
                  ? documentsController.text.split(',').map((e) => e.trim()).where((e) => e.isNotEmpty).toList()
                  : [];

              final schemeData = {
                'title': nameController.text,
                'description': descriptionController.text,
                'category': categoryController.text.isNotEmpty ? categoryController.text : 'other',
                'benefits': benefitController.text.isNotEmpty ? benefitController.text : 'Not specified',
                'eligibilityCriteria': eligibilityController.text.isNotEmpty ? eligibilityController.text : 'General',
                'documentsRequired': docsList,
                'howToApply': howToApplyController.text.isNotEmpty ? howToApplyController.text : 'Contact local office',
              };

              try {
                if (isEditing) {
                  await _apiService.updateScheme(
                    scheme.id,
                    schemeData,
                    officerProvider.token!,
                  );
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Scheme updated successfully')),
                  );
                } else {
                  await _apiService.createScheme(schemeData, officerProvider.token!);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Scheme created successfully')),
                  );
                }
                Navigator.pop(context);
                _loadSchemes();
              } catch (e) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Error: $e')),
                );
              }
            },
            child: Text(isEditing ? 'Update' : 'Create'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Scheme Management'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              setState(() {
                _isLoading = true;
                _error = null;
              });
              _loadSchemes();
            },
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text('Error: $_error'),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () {
                          setState(() {
                            _isLoading = true;
                            _error = null;
                          });
                          _loadSchemes();
                        },
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                )
              : _schemes.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(
                            Icons.policy_outlined,
                            size: 80,
                            color: Colors.grey,
                          ),
                          const SizedBox(height: 16),
                          const Text(
                            'No schemes available',
                            style: TextStyle(
                              fontSize: 18,
                              color: Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 24),
                          ElevatedButton.icon(
                            onPressed: () => _showSchemeDialog(),
                            icon: const Icon(Icons.add),
                            label: const Text('Add First Scheme'),
                          ),
                        ],
                      ),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _schemes.length,
                      itemBuilder: (context, index) {
                        final scheme = _schemes[index];
                        return Card(
                          margin: const EdgeInsets.only(bottom: 16),
                          child: ExpansionTile(
                            leading: CircleAvatar(
                              backgroundColor: Theme.of(context).primaryColor.withOpacity(0.1),
                              child: Icon(
                                Icons.policy,
                                color: Theme.of(context).primaryColor,
                              ),
                            ),
                            title: Text(
                              scheme.name,
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            subtitle: Text(
                              scheme.description,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                            children: [
                              Padding(
                                padding: const EdgeInsets.all(16),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    if (scheme.category.isNotEmpty) ...[
                                      Row(
                                        children: [
                                          const Icon(Icons.category, size: 16),
                                          const SizedBox(width: 8),
                                          Text('Category: ${scheme.category}'),
                                        ],
                                      ),
                                      const SizedBox(height: 8),
                                    ],
                                    if (scheme.benefit.isNotEmpty) ...[
                                      const Text(
                                        'Benefits:',
                                        style: TextStyle(fontWeight: FontWeight.bold),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.only(left: 16, top: 4),
                                        child: Text(scheme.benefit),
                                      ),
                                      const SizedBox(height: 8),
                                    ],
                                    if (scheme.eligibility.isNotEmpty) ...[
                                      const Text(
                                        'Eligibility:',
                                        style: TextStyle(fontWeight: FontWeight.bold),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.only(left: 16, top: 4),
                                        child: Text(scheme.eligibility),
                                      ),
                                      const SizedBox(height: 8),
                                    ],
                                    if (scheme.documents.isNotEmpty) ...[
                                      const Text(
                                        'Required Documents:',
                                        style: TextStyle(fontWeight: FontWeight.bold),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.only(left: 16, top: 4),
                                        child: Text(scheme.documents),
                                      ),
                                      const SizedBox(height: 8),
                                    ],
                                    const SizedBox(height: 16),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.end,
                                      children: [
                                        TextButton.icon(
                                          onPressed: () => _showSchemeDialog(scheme: scheme),
                                          icon: const Icon(Icons.edit, size: 18),
                                          label: const Text('Edit'),
                                        ),
                                        const SizedBox(width: 8),
                                        TextButton.icon(
                                          onPressed: () => _deleteScheme(scheme.id),
                                          icon: const Icon(Icons.delete, size: 18),
                                          label: const Text('Delete'),
                                          style: TextButton.styleFrom(
                                            foregroundColor: Colors.red,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                    ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showSchemeDialog(),
        icon: const Icon(Icons.add),
        label: const Text('Add Scheme'),
      ),
    );
  }
}
