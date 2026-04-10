import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/scheme_model.dart';

class SchemeDetailScreen extends StatefulWidget {
  final String schemeId;

  const SchemeDetailScreen({super.key, required this.schemeId});

  @override
  State<SchemeDetailScreen> createState() => _SchemeDetailScreenState();
}

class _SchemeDetailScreenState extends State<SchemeDetailScreen> {
  final ApiService _apiService = ApiService();
  Scheme? _scheme;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadScheme();
  }

  Future<void> _loadScheme() async {
    try {
      final response = await _apiService.getSchemeById(widget.schemeId);
      final scheme = Scheme.fromJson(response['scheme']);
      setState(() {
        _scheme = scheme;
        _isLoading = false;
      });

      // Auto-speak the scheme details after a short delay
      if (mounted) {
        await Future.delayed(const Duration(milliseconds: 500));
        if (!mounted) return;
        
        final ttsProvider = context.read<TTSProvider>();
        final languageProvider = context.read<LanguageProvider>();
        final lang = languageProvider.currentLanguage;
        
        if (lang == 'te' && scheme.nameInTelugu.isNotEmpty) {
          // Speak in Telugu
          final textParts = <String>[];
          if (scheme.nameInTelugu.isNotEmpty) textParts.add(scheme.nameInTelugu);
          if (scheme.descriptionInTelugu.isNotEmpty) textParts.add(scheme.descriptionInTelugu);
          if (scheme.benefitInTelugu.isNotEmpty) textParts.add('లాభం: ${scheme.benefitInTelugu}');
          
          if (textParts.isNotEmpty) {
            await ttsProvider.speak(textParts.join('. '), language: 'te');
          }
        } else if (scheme.name.isNotEmpty) {
          // Speak in English
          final textParts = <String>[];
          if (scheme.name.isNotEmpty) textParts.add(scheme.name);
          if (scheme.description.isNotEmpty) textParts.add(scheme.description);
          if (scheme.benefit.isNotEmpty) textParts.add('Benefit: ${scheme.benefit}');
          
          if (textParts.isNotEmpty) {
            await ttsProvider.speak(textParts.join('. '), language: 'en');
          }
        }
      }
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

    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: Text(languageProvider.t('loading'))),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    if (_error != null || _scheme == null) {
      return Scaffold(
        appBar: AppBar(title: Text(languageProvider.t('error'))),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(languageProvider.t('somethingWentWrong')),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: Text(languageProvider.t('close')),
              ),
            ],
          ),
        ),
      );
    }

    final scheme = _scheme!;
    final lang = languageProvider.currentLanguage;
    final name = lang == 'te' ? scheme.nameInTelugu : scheme.name;
    final description = lang == 'te' ? scheme.descriptionInTelugu : scheme.description;
    final benefit = lang == 'te' ? scheme.benefitInTelugu : scheme.benefit;
    final eligibility = lang == 'te' ? scheme.eligibilityInTelugu : scheme.eligibility;
    final howToApply = lang == 'te' ? scheme.howToApplyInTelugu : scheme.howToApply;
    final documents = lang == 'te' ? scheme.documentsInTelugu : scheme.documents;

    return Scaffold(
      appBar: AppBar(
        title: Text(name),
        actions: [
          // Speak in current language
          IconButton(
            icon: Icon(ttsProvider.isSpeaking ? Icons.stop : Icons.volume_up),
            tooltip: languageProvider.t('listenInCurrentLanguage'),
            onPressed: () {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
              } else {
                // Build text with non-empty fields only
                final textParts = <String>[];
                if (name.isNotEmpty) textParts.add(name);
                if (description.isNotEmpty) textParts.add(description);
                if (benefit.isNotEmpty) {
                  final benefitLabel = lang == 'te' ? 'లాభం' : 'Benefit';
                  textParts.add('$benefitLabel: $benefit');
                }
                if (eligibility.isNotEmpty) {
                  final eligibilityLabel = lang == 'te' ? 'అర్హత' : 'Eligibility';
                  textParts.add('$eligibilityLabel: $eligibility');
                }
                if (howToApply.isNotEmpty) {
                  final howToApplyLabel = lang == 'te' ? 'దరఖాస్తు ఎలా చేయాలి' : 'How to apply';
                  textParts.add('$howToApplyLabel: $howToApply');
                }
                
                if (textParts.isNotEmpty) {
                  ttsProvider.speak(textParts.join('. '), language: lang);
                }
              }
            },
          ),
          // Language menu for reading aloud
          PopupMenuButton<String>(
            icon: const Icon(Icons.language),
            tooltip: 'Read aloud in different language',
            onSelected: (value) {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
                return;
              }
              
              if (value == 'english') {
                // Build English text with non-empty fields only
                final textParts = <String>[];
                if (scheme.name.isNotEmpty) textParts.add(scheme.name);
                if (scheme.description.isNotEmpty) textParts.add(scheme.description);
                if (scheme.benefit.isNotEmpty) textParts.add('Benefit: ${scheme.benefit}');
                if (scheme.eligibility.isNotEmpty) textParts.add('Eligibility: ${scheme.eligibility}');
                if (scheme.howToApply.isNotEmpty) textParts.add('How to apply: ${scheme.howToApply}');
                
                if (textParts.isNotEmpty) {
                  ttsProvider.speak(textParts.join('. '), language: 'en');
                }
              } else if (value == 'telugu') {
                // Build Telugu text with non-empty fields only
                final textParts = <String>[];
                if (scheme.nameInTelugu.isNotEmpty) textParts.add(scheme.nameInTelugu);
                if (scheme.descriptionInTelugu.isNotEmpty) textParts.add(scheme.descriptionInTelugu);
                if (scheme.benefitInTelugu.isNotEmpty) textParts.add('లాభం: ${scheme.benefitInTelugu}');
                if (scheme.eligibilityInTelugu.isNotEmpty) textParts.add('అర్హత: ${scheme.eligibilityInTelugu}');
                if (scheme.howToApplyInTelugu.isNotEmpty) textParts.add('దరఖాస్తు ఎలా చేయాలి: ${scheme.howToApplyInTelugu}');
                
                if (textParts.isNotEmpty) {
                  ttsProvider.speak(textParts.join('. '), language: 'te');
                }
              } else if (value == 'both') {
                // Speak in both languages sequentially
                final englishParts = <String>[];
                if (scheme.name.isNotEmpty) englishParts.add(scheme.name);
                if (scheme.description.isNotEmpty) englishParts.add(scheme.description);
                if (scheme.benefit.isNotEmpty) englishParts.add('Benefit: ${scheme.benefit}');
                if (scheme.eligibility.isNotEmpty) englishParts.add('Eligibility: ${scheme.eligibility}');
                if (scheme.howToApply.isNotEmpty) englishParts.add('How to apply: ${scheme.howToApply}');
                
                final teluguParts = <String>[];
                if (scheme.nameInTelugu.isNotEmpty) teluguParts.add(scheme.nameInTelugu);
                if (scheme.descriptionInTelugu.isNotEmpty) teluguParts.add(scheme.descriptionInTelugu);
                if (scheme.benefitInTelugu.isNotEmpty) teluguParts.add('లాభం: ${scheme.benefitInTelugu}');
                if (scheme.eligibilityInTelugu.isNotEmpty) teluguParts.add('అర్హత: ${scheme.eligibilityInTelugu}');
                if (scheme.howToApplyInTelugu.isNotEmpty) teluguParts.add('దరఖాస్తు ఎలా చేయాలి: ${scheme.howToApplyInTelugu}');
                
                // Speak English first, then Telugu
                if (englishParts.isNotEmpty) {
                  ttsProvider.speak(englishParts.join('. '), language: 'en').then((_) {
                    // Wait a bit and then speak Telugu
                    if (teluguParts.isNotEmpty) {
                      Future.delayed(const Duration(milliseconds: 800), () {
                        ttsProvider.speak(teluguParts.join('. '), language: 'te');
                      });
                    }
                  });
                } else if (teluguParts.isNotEmpty) {
                  ttsProvider.speak(teluguParts.join('. '), language: 'te');
                }
              }
            },
            itemBuilder: (context) => [
              PopupMenuItem(
                value: 'english',
                child: Row(
                  children: [
                    const Icon(Icons.record_voice_over, size: 20),
                    const SizedBox(width: 8),
                    Text(lang == 'en' ? 'Read in English' : 'ఆంగ్లంలో చదవండి'),
                  ],
                ),
              ),
              PopupMenuItem(
                value: 'telugu',
                child: Row(
                  children: [
                    const Icon(Icons.record_voice_over, size: 20),
                    const SizedBox(width: 8),
                    Text(lang == 'en' ? 'Read in Telugu' : 'తెలుగులో చదవండి'),
                  ],
                ),
              ),
              PopupMenuItem(
                value: 'both',
                child: Row(
                  children: [
                    const Icon(Icons.translate, size: 20),
                    const SizedBox(width: 8),
                    Text(lang == 'en' ? 'Read in Both Languages' : 'రెండు భాషలలో చదవండి'),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Benefit card
            Card(
              color: Colors.green.shade50,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    const Icon(Icons.attach_money, size: 32, color: Colors.green),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            languageProvider.t('benefit'),
                            style: const TextStyle(
                              fontSize: 14,
                              color: Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            benefit,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              color: Colors.green,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            
            _buildSection(
              languageProvider.t('aboutScheme'),
              description,
              Icons.info_outline,
            ),
            
            _buildSection(
              languageProvider.t('eligibility'),
              eligibility,
              Icons.check_circle_outline,
            ),
            
            _buildSection(
              languageProvider.t('howToApply'),
              howToApply,
              Icons.assignment_outlined,
            ),
            
            _buildSection(
              languageProvider.t('documents'),
              documents,
              Icons.description_outlined,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSection(String title, String content, IconData icon) {
    // Show a message if content is empty
    final displayContent = content.isEmpty || content.trim().isEmpty
        ? 'Information not available at this time.'
        : content;
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, color: Colors.blue),
            const SizedBox(width: 8),
            Text(
              title,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Text(
          displayContent,
          style: TextStyle(
            fontSize: 16,
            height: 1.5,
            color: content.isEmpty || content.trim().isEmpty
                ? Colors.grey
                : Colors.black,
            fontStyle: content.isEmpty || content.trim().isEmpty
                ? FontStyle.italic
                : FontStyle.normal,
          ),
        ),
        const SizedBox(height: 24),
      ],
    );
  }
}
