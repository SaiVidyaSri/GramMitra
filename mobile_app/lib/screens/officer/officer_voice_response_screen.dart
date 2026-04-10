import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:record/record.dart';
import 'package:path_provider/path_provider.dart';
import 'package:audioplayers/audioplayers.dart';
import 'dart:io';
import 'dart:convert';
import '../../providers/officer_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/grievance_model.dart';

class OfficerVoiceResponseScreen extends StatefulWidget {
  final Grievance grievance;

  const OfficerVoiceResponseScreen({
    super.key,
    required this.grievance,
  });

  @override
  State<OfficerVoiceResponseScreen> createState() => _OfficerVoiceResponseScreenState();
}

class _OfficerVoiceResponseScreenState extends State<OfficerVoiceResponseScreen> {
  final ApiService _apiService = ApiService();
  final TextEditingController _remarksController = TextEditingController();
  final AudioRecorder _audioRecorder = AudioRecorder();
  final AudioPlayer _audioPlayer = AudioPlayer();
  
  String _selectedStatus = 'pending';
  bool _isRecording = false;
  bool _isSubmitting = false;
  bool _isPlaying = false;
  String? _recordedAudioPath;

  @override
  void initState() {
    super.initState();
    _selectedStatus = widget.grievance.status;
    _remarksController.text = widget.grievance.remarks ?? '';
    
    // Read out the grievance details
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      
      final text = '''
        ${languageProvider.t('grievanceDetail')}.
        ${languageProvider.t('category')}: ${widget.grievance.category}.
        ${languageProvider.t('status')}: ${widget.grievance.status}.
        ${languageProvider.t('description')}: ${widget.grievance.description}.
      ''';
      
      ttsProvider.speak(text, language: languageProvider.currentLanguage);
    });
  }

  Future<void> _toggleRecording() async {
    if (_isRecording) {
      // Stop recording
      final path = await _audioRecorder.stop();
      setState(() {
        _recordedAudioPath = path;
        _isRecording = false;
      });
      
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        'Recording stopped. You can play it back or submit.',
        language: languageProvider.currentLanguage,
      );
    } else {
      // Start recording
      final status = await Permission.microphone.request();
      if (status.isGranted) {
        final directory = await getTemporaryDirectory();
        final path = '${directory.path}/officer_response_${DateTime.now().millisecondsSinceEpoch}.m4a';
        
        await _audioRecorder.start(
          RecordConfig(encoder: AudioEncoder.aacLc),
          path: path,
        );
        
        setState(() {
          _isRecording = true;
        });
        
        final ttsProvider = context.read<TTSProvider>();
        final languageProvider = context.read<LanguageProvider>();
        ttsProvider.speak(
          'Recording started. Speak your response.',
          language: languageProvider.currentLanguage,
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Microphone permission denied')),
        );
      }
    }
  }

  Future<void> _togglePlayback() async {
    if (_recordedAudioPath == null) return;
    
    if (_isPlaying) {
      await _audioPlayer.stop();
      setState(() => _isPlaying = false);
    } else {
      await _audioPlayer.play(DeviceFileSource(_recordedAudioPath!));
      setState(() => _isPlaying = true);
      
      _audioPlayer.onPlayerComplete.listen((_) {
        if (mounted) {
          setState(() => _isPlaying = false);
        }
      });
    }
  }

  Future<void> _submitResponse() async {
    if (_remarksController.text.isEmpty && _recordedAudioPath == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please add remarks or record a voice response')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      String? voiceNoteData;
      String? voiceNoteMimeType;
      
      // Convert audio to base64 if recorded
      if (_recordedAudioPath != null) {
        final audioFile = File(_recordedAudioPath!);
        final audioBytes = await audioFile.readAsBytes();
        voiceNoteData = base64Encode(audioBytes);
        voiceNoteMimeType = 'audio/mp4'; // m4a is mp4 audio
      }
      
      final officerProvider = context.read<OfficerProvider>();
      await _apiService.updateGrievanceStatus(
        widget.grievance.id,
        _selectedStatus,
        _remarksController.text.isEmpty ? null : _remarksController.text,
        officerProvider.token!,
        voiceNoteData: voiceNoteData,
        voiceNoteMimeType: voiceNoteMimeType,
      );

      if (mounted) {
        final ttsProvider = context.read<TTSProvider>();
        final languageProvider = context.read<LanguageProvider>();
        
        ttsProvider.speak(
          '${languageProvider.t('success')}. Response submitted successfully.',
          language: languageProvider.currentLanguage,
        );

        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Response submitted successfully')),
        );
        
        Navigator.pop(context, true);
      }
    } catch (e) {
      setState(() => _isSubmitting = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    final ttsProvider = context.watch<TTSProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text('${languageProvider.t('respond')} to Grievance'),
        actions: [
          IconButton(
            icon: Icon(ttsProvider.isSpeaking ? Icons.stop : Icons.volume_up),
            onPressed: () {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
              } else {
                final text = '''Grievance response screen. 
                  Category: ${widget.grievance.category}. 
                  Status: ${_selectedStatus}. 
                  Tap record button to respond with voice.''';
                ttsProvider.speak(text, language: languageProvider.currentLanguage);
              }
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Grievance Details Card
            _buildGrievanceCard(languageProvider, ttsProvider),
            
            const SizedBox(height: 24),
            
            // Status Selection
            Text(
              languageProvider.t('updateStatus'),
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            _buildStatusDropdown(languageProvider, ttsProvider),
            
            const SizedBox(height: 24),
            
            // Voice Recording Section
            Text(
              'Voice Response',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            _buildVoiceRecorder(languageProvider, ttsProvider),
            
            const SizedBox(height: 24),
            
            // Text Response Section
            Text(
              'Text Response / Remarks',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _remarksController,
              decoration: InputDecoration(
                labelText: languageProvider.t('remarks'),
                hintText: 'Enter your response or remarks',
                border: const OutlineInputBorder(),
                prefixIcon: const Icon(Icons.message),
              ),
              maxLines: 5,
              onTap: () {
                ttsProvider.speak(
                  'Text response field. Type your remarks here.',
                  language: languageProvider.currentLanguage,
                );
              },
            ),
            
            const SizedBox(height: 32),
            
            // Submit Button
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: _isSubmitting ? null : _submitResponse,
                icon: _isSubmitting
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                      )
                    : const Icon(Icons.send),
                label: Text(
                  _isSubmitting ? 'Submitting...' : 'Submit Response',
                  style: const TextStyle(fontSize: 18),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGrievanceCard(LanguageProvider languageProvider, TTSProvider ttsProvider) {
    return Card(
      elevation: 2,
      child: InkWell(
        onTap: () {
          final text = '''Grievance details. 
            Category: ${widget.grievance.category}. 
            Village: ${widget.grievance.village}. 
            Description: ${widget.grievance.description}''';
          ttsProvider.speak(text, language: languageProvider.currentLanguage);
        },
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.feedback, color: Colors.blue),
                  const SizedBox(width: 8),
                  Text(
                    '${languageProvider.t('grievanceDetail')}',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const Divider(height: 24),
              _buildInfoRow(Icons.category, languageProvider.t('category'), widget.grievance.category),
              const SizedBox(height: 8),
              _buildInfoRow(Icons.location_on, languageProvider.t('village'), widget.grievance.village),
              const SizedBox(height: 8),
              _buildInfoRow(Icons.calendar_today, 'Date', widget.grievance.createdAt.toString().substring(0, 10)),
              const SizedBox(height: 12),
              Text(
                '${languageProvider.t('description')}:',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 4),
              Text(widget.grievance.description),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey),
        const SizedBox(width: 8),
        Text('$label: ', style: const TextStyle(fontWeight: FontWeight.w600)),
        Text(value),
      ],
    );
  }

  Widget _buildStatusDropdown(LanguageProvider languageProvider, TTSProvider ttsProvider) {
    return DropdownButtonFormField<String>(
      value: _selectedStatus,
      decoration: const InputDecoration(
        border: OutlineInputBorder(),
        prefixIcon: Icon(Icons.update),
      ),
      items: ['pending', 'in-progress', 'resolved', 'rejected'].map((status) {
        return DropdownMenuItem(
          value: status,
          child: Text(languageProvider.t(status)),
        );
      }).toList(),
      onChanged: (value) {
        if (value != null) {
          setState(() => _selectedStatus = value);
          ttsProvider.speak(
            'Status changed to ${languageProvider.t(value)}',
            language: languageProvider.currentLanguage,
          );
        }
      },
    );
  }

  Widget _buildVoiceRecorder(LanguageProvider languageProvider, TTSProvider ttsProvider) {
    return Card(
      color: _isRecording ? Colors.red.shade50 : Colors.blue.shade50,
      child: Padding(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          children: [
            // Record button
            InkWell(
              onTap: _toggleRecording,
              child: Column(
                children: [
                  Icon(
                    _isRecording ? Icons.mic : Icons.mic_none,
                    size: 48,
                    color: _isRecording ? Colors.red : Colors.blue,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    _isRecording ? 'Recording... Tap to stop' : 'Tap to record voice response',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: _isRecording ? Colors.red : Colors.blue,
                    ),
                  ),
                ],
              ),
            ),
            
            // Playback controls if audio is recorded
            if (_recordedAudioPath != null) ...[
              const SizedBox(height: 16),
              const Divider(),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.check_circle, color: Colors.green),
                  const SizedBox(width: 8),
                  const Text(
                    'Voice recorded',
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: Colors.green,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  // Play/Stop button
                  ElevatedButton.icon(
                    onPressed: _togglePlayback,
                    icon: Icon(_isPlaying ? Icons.stop : Icons.play_arrow),
                    label: Text(_isPlaying ? 'Stop' : 'Play'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: _isPlaying ? Colors.orange : Colors.green,
                    ),
                  ),
                  const SizedBox(width: 12),
                  // Delete button
                  OutlinedButton.icon(
                    onPressed: () {
                      setState(() {
                        _recordedAudioPath = null;
                        _isPlaying = false;
                      });
                      _audioPlayer.stop();
                      ttsProvider.speak(
                        'Recording deleted',
                        language: languageProvider.currentLanguage,
                      );
                    },
                    icon: const Icon(Icons.delete, color: Colors.red),
                    label: const Text('Delete', style: TextStyle(color: Colors.red)),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }

  @override
  void dispose() {
    _remarksController.dispose();
    _audioRecorder.dispose();
    _audioPlayer.dispose();
    super.dispose();
  }
}
