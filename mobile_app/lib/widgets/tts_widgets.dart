import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/tts_provider.dart';
import '../providers/language_provider.dart';

/// A wrapper widget that adds TTS (Text-to-Speech) functionality to any widget
/// When tapped, it speaks the provided text before executing the onTap callback
class TTSButton extends StatelessWidget {
  final Widget child;
  final VoidCallback? onTap;
  final String textToSpeak;
  final bool autoSpeak;

  const TTSButton({
    super.key,
    required this.child,
    this.onTap,
    required this.textToSpeak,
    this.autoSpeak = false,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.watch<TTSProvider>();
    final languageProvider = context.watch<LanguageProvider>();

    if (autoSpeak) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        ttsProvider.speak(
          textToSpeak,
          language: languageProvider.currentLanguage,
        );
      });
    }

    return GestureDetector(
      onTap: onTap == null
          ? null
          : () {
              // Speak the text first
              ttsProvider.speak(
                textToSpeak,
                language: languageProvider.currentLanguage,
              );
              // Then execute the callback
              onTap?.call();
            },
      child: child,
    );
  }
}

/// Enhanced button with built-in TTS support
class TTSElevatedButton extends StatelessWidget {
  final VoidCallback? onPressed;
  final Widget child;
  final String textToSpeak;

  const TTSElevatedButton({
    super.key,
    required this.onPressed,
    required this.child,
    required this.textToSpeak,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.read<TTSProvider>();
    final languageProvider = context.read<LanguageProvider>();

    return ElevatedButton(
      onPressed: onPressed == null
          ? null
          : () {
              ttsProvider.speak(
                textToSpeak,
                language: languageProvider.currentLanguage,
              );
              onPressed?.call();
            },
      child: child,
    );
  }
}

/// Enhanced card with TTS on tap
class TTSCard extends StatelessWidget {
  final Widget child;
  final VoidCallback? onTap;
  final String textToSpeak;
  final EdgeInsets? padding;
  final EdgeInsets? margin;

  const TTSCard({
    super.key,
    required this.child,
    this.onTap,
    required this.textToSpeak,
    this.padding,
    this.margin,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.read<TTSProvider>();
    final languageProvider = context.read<LanguageProvider>();

    return Card(
      margin: margin,
      child: InkWell(
        onTap: onTap == null
            ? null
            : () {
                ttsProvider.speak(
                  textToSpeak,
                  language: languageProvider.currentLanguage,
                );
                onTap?.call();
              },
        child: Padding(
          padding: padding ?? const EdgeInsets.all(16.0),
          child: child,
        ),
      ),
    );
  }
}

/// Enhanced ListTile with TTS on tap
class TTSListTile extends StatelessWidget {
  final Widget? leading;
  final Widget? title;
  final Widget? subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;
  final String textToSpeak;

  const TTSListTile({
    super.key,
    this.leading,
    this.title,
    this.subtitle,
    this.trailing,
    this.onTap,
    required this.textToSpeak,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.read<TTSProvider>();
    final languageProvider = context.read<LanguageProvider>();

    return ListTile(
      leading: leading,
      title: title,
      subtitle: subtitle,
      trailing: trailing,
      onTap: onTap == null
          ? null
          : () {
              ttsProvider.speak(
                textToSpeak,
                language: languageProvider.currentLanguage,
              );
              onTap?.call();
            },
    );
  }
}

/// Enhanced IconButton with TTS
class TTSIconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback? onPressed;
  final String textToSpeak;
  final Color? color;

  const TTSIconButton({
    super.key,
    required this.icon,
    this.onPressed,
    required this.textToSpeak,
    this.color,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.read<TTSProvider>();
    final languageProvider = context.read<LanguageProvider>();

    return IconButton(
      icon: Icon(icon),
      color: color,
      onPressed: onPressed == null
          ? null
          : () {
              ttsProvider.speak(
                textToSpeak,
                language: languageProvider.currentLanguage,
              );
              onPressed?.call();
            },
    );
  }
}

/// Enhanced FloatingActionButton with TTS
class TTSFloatingActionButton extends StatelessWidget {
  final Widget child;
  final VoidCallback? onPressed;
  final String textToSpeak;

  const TTSFloatingActionButton({
    super.key,
    required this.child,
    this.onPressed,
    required this.textToSpeak,
  });

  @override
  Widget build(BuildContext context) {
    final ttsProvider = context.read<TTSProvider>();
    final languageProvider = context.read<LanguageProvider>();

    return FloatingActionButton(
      onPressed: onPressed == null
          ? null
          : () {
              ttsProvider.speak(
                textToSpeak,
                language: languageProvider.currentLanguage,
              );
              onPressed?.call();
            },
      child: child,
    );
  }
}
