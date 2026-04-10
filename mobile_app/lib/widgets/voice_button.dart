import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/tts_provider.dart';
import '../../providers/language_provider.dart';

class VoiceButton extends StatelessWidget {
  const VoiceButton({super.key});

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.watch<TTSProvider>();
    final languageProvider = context.watch<LanguageProvider>();

    return IconButton(
      icon: Icon(
        ttsProvider.isSpeaking ? Icons.volume_up : Icons.volume_off,
        color: ttsProvider.isEnabled ? Colors.blue : Colors.grey,
      ),
      onPressed: () {
        if (ttsProvider.isSpeaking) {
          ttsProvider.stop();
        } else {
          showDialog(
            context: context,
            builder: (context) => AlertDialog(
              title: Text(languageProvider.t('voiceSpeed')),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    '${languageProvider.t('enableVoice')}: ${ttsProvider.isEnabled ? languageProvider.t('yes') : languageProvider.t('no')}',
                  ),
                  Switch(
                    value: ttsProvider.isEnabled,
                    onChanged: (value) {
                      ttsProvider.setEnabled(value);
                    },
                  ),
                  const SizedBox(height: 16),
                  Text(languageProvider.t('voiceSpeed')),
                  Slider(
                    value: ttsProvider.rate,
                    min: 0.1,
                    max: 1.0,
                    divisions: 9,
                    label: ttsProvider.rate.toStringAsFixed(1),
                    onChanged: (value) {
                      ttsProvider.setRate(value);
                    },
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: Text(languageProvider.t('close')),
                ),
              ],
            ),
          );
        }
      },
    );
  }
}
