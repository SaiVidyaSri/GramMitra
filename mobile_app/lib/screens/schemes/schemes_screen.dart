import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/scheme_model.dart';
import '../../utils/app_router.dart';

class SchemesScreen extends StatefulWidget {
  const SchemesScreen({super.key});

  @override
  State<SchemesScreen> createState() => _SchemesScreenState();
}

class _SchemesScreenState extends State<SchemesScreen> {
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
        languageProvider.t('schemesTitle'),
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

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    final ttsProvider = context.watch<TTSProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('schemes')),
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
                          _loadSchemes();
                        },
                        child: Text(languageProvider.t('retry')),
                      ),
                    ],
                  ),
                )
              : _schemes.isEmpty
                  ? Center(
                      child: Text(languageProvider.t('noSchemesAvailable')),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _schemes.length,
                      itemBuilder: (context, index) {
                        final scheme = _schemes[index];
                        final name = languageProvider.currentLanguage == 'te'
                            ? scheme.nameInTelugu
                            : scheme.name;
                        final description =
                            languageProvider.currentLanguage == 'te'
                                ? scheme.descriptionInTelugu
                                : scheme.description;
                        final benefit = languageProvider.currentLanguage == 'te'
                            ? scheme.benefitInTelugu
                            : scheme.benefit;

                        return Card(
                          margin: const EdgeInsets.only(bottom: 16),
                          child: InkWell(
                            onTap: () {
                              Navigator.pushNamed(
                                context,
                                AppRouter.schemeDetail,
                                arguments: scheme.id,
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
                                          name,
                                          style: const TextStyle(
                                            fontSize: 18,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      IconButton(
                                        icon: Icon(
                                          ttsProvider.isSpeaking
                                              ? Icons.stop
                                              : Icons.volume_up,
                                          color: Colors.blue,
                                        ),
                                        onPressed: () {
                                          if (ttsProvider.isSpeaking) {
                                            ttsProvider.stop();
                                          } else {
                                            ttsProvider.speak(
                                              '$name. $description. ${languageProvider.t('benefit')}: $benefit',
                                              language: languageProvider
                                                  .currentLanguage,
                                            );
                                          }
                                        },
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    description,
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      color: Colors.grey,
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  Row(
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 12,
                                          vertical: 6,
                                        ),
                                        decoration: BoxDecoration(
                                          color: Colors.green.shade50,
                                          borderRadius: BorderRadius.circular(20),
                                        ),
                                        child: Row(
                                          children: [
                                            const Icon(
                                              Icons.attach_money,
                                              size: 16,
                                              color: Colors.green,
                                            ),
                                            const SizedBox(width: 4),
                                            Text(
                                              benefit,
                                              style: const TextStyle(
                                                color: Colors.green,
                                                fontWeight: FontWeight.w600,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      const Spacer(),
                                      Text(
                                        languageProvider.t('viewDetails'),
                                        style: TextStyle(
                                          color: Theme.of(context).primaryColor,
                                          fontWeight: FontWeight.w600,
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
    );
  }
}
