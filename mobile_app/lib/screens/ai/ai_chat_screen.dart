import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';

class AIChatScreen extends StatefulWidget {
  const AIChatScreen({super.key});

  @override
  State<AIChatScreen> createState() => _AIChatScreenState();
}

class _AIChatScreenState extends State<AIChatScreen> {
  final List<ChatMessage> _messages = [];
  final TextEditingController _textController = TextEditingController();
  final stt.SpeechToText _speech = stt.SpeechToText();
  bool _isListening = false;
  bool _speechAvailable = false;

  @override
  void initState() {
    super.initState();
    _initSpeech();
    _addWelcomeMessage();
    
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        languageProvider.t('aiWelcome'),
        language: languageProvider.currentLanguage,
      );
    });
  }

  @override
  void dispose() {
    _textController.dispose();
    _speech.stop();
    super.dispose();
  }

  Future<void> _initSpeech() async {
    _speechAvailable = await _speech.initialize();
    setState(() {});
  }

  void _addWelcomeMessage() {
    setState(() {
      _messages.add(
        ChatMessage(
          text: 'Hello! I am GramMitra AI Assistant. How can I help you today? You can ask me about schemes, grievances, or village services.',
          isUser: false,
        ),
      );
    });
  }

  Future<void> _startListening() async {
    if (!_speechAvailable) return;
    
    final languageProvider = context.read<LanguageProvider>();
    final locale = languageProvider.currentLanguage == 'te' ? 'te_IN' : 'en_US';
    
    await _speech.listen(
      onResult: (result) {
        setState(() {
          _textController.text = result.recognizedWords;
        });
      },
      localeId: locale,
    );
    
    setState(() => _isListening = true);
  }

  Future<void> _stopListening() async {
    await _speech.stop();
    setState(() => _isListening = false);
  }

  void _handleSubmit(String text) {
    if (text.trim().isEmpty) return;

    final languageProvider = context.read<LanguageProvider>();
    final ttsProvider = context.read<TTSProvider>();

    // Add user message
    setState(() {
      _messages.add(ChatMessage(text: text, isUser: true));
      _textController.clear();
    });

    // Generate AI response
    final response = _generateResponse(text.toLowerCase(), languageProvider);
    
    setState(() {
      _messages.add(ChatMessage(text: response, isUser: false));
    });

    // Speak the response
    ttsProvider.speak(response, language: languageProvider.currentLanguage);
  }

  String _generateResponse(String query, LanguageProvider languageProvider) {
    // Simple rule-based responses - In production, this would call an AI API
    final isEnglish = languageProvider.currentLanguage == 'en';
    
    if (query.contains('scheme') || query.contains('యోజన')) {
      return isEnglish
          ? 'We have several government schemes available:\n\n1. PM Kisan - Financial assistance to farmers\n2. Ayushman Bharat - Health insurance\n3. Housing schemes - Free housing for eligible families\n\nYou can browse all schemes in the Schemes section.'
          : 'మేము అనేక ప్రభుత్వ పథకాలను అందిస్తున్నాము:\n\n1. PM కిసాన్ - రైతులకు ఆర్థిక సహాయం\n2. ఆయుష్మాన్ భారత్ - ఆరోగ్య బీమా\n3. గృహ పథకాలు - అర్హులైన కుటుంబాలకు ఉచిత గృహాలు\n\nమీరు పథకాల విభాగంలో అన్ని పథకాలను చూడవచ్చు.';
    }
    
    if (query.contains('grievance') || query.contains('complaint') || query.contains('ఫిర్యాదు')) {
      return isEnglish
          ? 'To submit a grievance:\n\n1. Click on "Create Grievance" button\n2. Fill in your details\n3. Select category (water, electricity, road, etc.)\n4. Add description, photos, or voice note\n5. Submit\n\nYou can track your grievance status in the Grievances section.'
          : 'ఫిర్యాదు సమర్పించడానికి:\n\n1. "ఫిర్యాదు సృష్టించండి" బటన్ క్లిక్ చేయండి\n2. మీ వివరాలను పూరించండి\n3. వర్గాన్ని ఎంచుకోండి (నీరు, విద్యుత్, రహదారి, మొదలైనవి)\n4. వివరణ, ఫోటోలు లేదా వాయిస్ నోట్ జోడించండి\n5. సమర్పించండి\n\nమీరు ఫిర్యాదుల విభాగంలో మీ ఫిర్యాదు స్థితిని ట్రాక్ చేయవచ్చు.';
    }
    
    if (query.contains('officer') || query.contains('contact') || query.contains('అధికారి')) {
      return isEnglish
          ? 'You can contact village officers through:\n\n1. Grievance system - Your complaints are automatically forwarded to relevant officers\n2. Officer contact details are available in the Officers section\n\nOfficers will respond to your grievances within 7 working days.'
          : 'మీరు గ్రామ అధికారులను సంప్రదించవచ్చు:\n\n1. ఫిర్యాదు వ్యవస్థ ద్వారా - మీ ఫిర్యాదులు స్వయంచాలకంగా సంబంధిత అధికారులకు పంపబడతాయి\n2. అధికారుల సంప్రదింపు వివరాలు అధికారుల విభాగంలో అందుబాటులో ఉన్నాయి\n\nఅధికారులు 7 పని దినాలలో మీ ఫిర్యాదులకు స్పందిస్తారు.';
    }
    
    if (query.contains('water') || query.contains('నీటి')) {
      return isEnglish
          ? 'For water-related issues:\n\n1. Create a grievance under "Water Supply" category\n2. Mention your exact location\n3. Describe the problem (no water, dirty water, leakage, etc.)\n4. Add photos if possible\n\nWater department officers will address your complaint promptly.'
          : 'నీటి సంబంధిత సమస్యల కోసం:\n\n1. "నీటి సరఫరా" వర్గంలో ఫిర్యాదు సృష్టించండి\n2. మీ ఖచ్చితమైన స్థానాన్ని పేర్కొనండి\n3. సమస్యను వివరించండి (నీరు లేదు, మురికి నీరు, లీకేజ్ మొదలైనవి)\n4. వీలైతే ఫోటోలు జోడించండి\n\nనీటి శాఖ అధికారులు మీ ఫిర్యాదును వెంటనే పరిష్కరిస్తారు.';
    }
    
    if (query.contains('help') || query.contains('how') || query.contains('సహాయం')) {
      return isEnglish
          ? 'I can help you with:\n\n• Information about government schemes\n• How to submit grievances\n• Tracking your complaints\n• Contacting officers\n• General village services information\n\nJust ask me anything!'
          : 'నేను మీకు సహాయం చేయగలను:\n\n• ప్రభుత్వ పథకాల గురించి సమాచారం\n• ఫిర్యాదులు ఎలా సమర్పించాలి\n• మీ ఫిర్యాదుల ట్రాకింగ్\n• అధికారులను సంప్రదించడం\n• సాధారణ గ్రామ సేవల సమాచారం\n\nఏదైనా అడగండి!';
    }
    
    // Default response
    return isEnglish
        ? 'I understand you\'re asking about "${query}". Could you please be more specific? I can help you with:\n\n• Government schemes\n• Filing grievances\n• Village services\n• Officer contacts\n\nOr you can ask me anything else!'
        : '"${query}" గురించి మీరు అడుగుతున్నారని నాకు అర్థమైంది. దయచేసి మరింత నిర్దిష్టంగా చెప్పగలరా? నేను మీకు సహాయం చేయగలను:\n\n• ప్రభుత్వ పథకాలు\n• ఫిర్యాదుల దాఖలు\n• గ్రామ సేవలు\n• అధికారుల సంప్రదింపులు\n\nలేదా మీరు నాకు మరేదైనా అడగవచ్చు!';
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    final ttsProvider = context.watch<TTSProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('aiChatTitle')),
        actions: [
          IconButton(
            icon: Icon(ttsProvider.isSpeaking ? Icons.volume_off : Icons.volume_up),
            onPressed: () {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
              }
            },
          ),
          PopupMenuButton<String>(
            onSelected: (value) {
              if (value == 'clear') {
                setState(() {
                  _messages.clear();
                  _addWelcomeMessage();
                });
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'clear',
                child: Text('Clear Chat'),
              ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Info banner
          Container(
            padding: const EdgeInsets.all(12),
            color: Colors.blue.shade50,
            child: Row(
              children: [
                Icon(Icons.info_outline, color: Colors.blue.shade700, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    languageProvider.currentLanguage == 'en'
                        ? 'Ask me anything about schemes, grievances, or services!'
                        : 'పథకాలు, ఫిర్యాదులు లేదా సేవల గురించి నన్ను అడగండి!',
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.blue.shade700,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Messages list
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              reverse: false,
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final message = _messages[index];
                return _buildMessageBubble(message);
              },
            ),
          ),

          // Input area
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Theme.of(context).cardColor,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                ),
              ],
            ),
            child: Row(
              children: [
                // Voice button
                if (_speechAvailable)
                  IconButton(
                    icon: Icon(
                      _isListening ? Icons.mic : Icons.mic_none,
                      color: _isListening ? Colors.red : null,
                    ),
                    onPressed: _isListening ? _stopListening : _startListening,
                  ),

                // Text input
                Expanded(
                  child: TextField(
                    controller: _textController,
                    decoration: InputDecoration(
                      hintText: languageProvider.t('typeYourMessage'),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(24),
                      ),
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                    ),
                    onSubmitted: _handleSubmit,
                  ),
                ),
                const SizedBox(width: 8),

                // Send button
                IconButton.filled(
                  icon: const Icon(Icons.send),
                  onPressed: () => _handleSubmit(_textController.text),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMessageBubble(ChatMessage message) {
    return Align(
      alignment: message.isUser ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(12),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.of(context).size.width * 0.75,
        ),
        decoration: BoxDecoration(
          color: message.isUser
              ? Theme.of(context).primaryColor
              : Colors.grey.shade200,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (!message.isUser)
              Row(
                children: [
                  Icon(
                    Icons.smart_toy,
                    size: 16,
                    color: Theme.of(context).primaryColor,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    'AI Assistant',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),
                ],
              ),
            if (!message.isUser) const SizedBox(height: 4),
            Text(
              message.text,
              style: TextStyle(
                color: message.isUser ? Colors.white : Colors.black87,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class ChatMessage {
  final String text;
  final bool isUser;

  ChatMessage({
    required this.text,
    required this.isUser,
  });
}
