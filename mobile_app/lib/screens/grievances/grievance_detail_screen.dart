import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:audioplayers/audioplayers.dart';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:path_provider/path_provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../models/grievance_model.dart';

class GrievanceDetailScreen extends StatefulWidget {
  final String grievanceId;

  const GrievanceDetailScreen({super.key, required this.grievanceId});

  @override
  State<GrievanceDetailScreen> createState() => _GrievanceDetailScreenState();
}

class _GrievanceDetailScreenState extends State<GrievanceDetailScreen> {
  final ApiService _apiService = ApiService();
  final AudioPlayer _audioPlayer = AudioPlayer();
  Grievance? _grievance;
  bool _isLoading = true;
  String? _error;
  String? _playingRemarkId;

  @override
  void initState() {
    super.initState();
    _loadGrievance();
  }

  Future<void> _loadGrievance() async {
    try {
      final response = await _apiService.getGrievanceById(
        widget.grievanceId,
        context.read<AuthProvider>().token ?? '',
      );
      final grievance = Grievance.fromJson(response['grievance']);
      setState(() {
        _grievance = grievance;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  Future<void> _playVoiceNote(String remarkId, String base64Audio, String mimeType) async {
    try {
      if (_playingRemarkId == remarkId) {
        // Stop playing
        await _audioPlayer.stop();
        setState(() => _playingRemarkId = null);
        return;
      }

      // Decode base64 to bytes
      final Uint8List audioBytes = base64Decode(base64Audio);
      
      // Save to temporary file
      final directory = await getTemporaryDirectory();
      final file = File('${directory.path}/temp_audio_$remarkId.m4a');
      await file.writeAsBytes(audioBytes);
      
      // Play the audio
      setState(() => _playingRemarkId = remarkId);
      await _audioPlayer.play(DeviceFileSource(file.path));
      
      // Listen for completion
      _audioPlayer.onPlayerComplete.listen((_) {
        if (mounted) {
          setState(() => _playingRemarkId = null);
        }
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error playing audio: $e')),
      );
      setState(() => _playingRemarkId = null);
    }
  }

  Future<void> _playUserVoiceNote(String base64Audio) async {
    try {
      if (_playingRemarkId == 'user_audio') {
        await _audioPlayer.stop();
        setState(() => _playingRemarkId = null);
        return;
      }

      final Uint8List audioBytes = base64Decode(base64Audio);
      final directory = await getTemporaryDirectory();
      final file = File('${directory.path}/temp_user_audio.m4a');
      await file.writeAsBytes(audioBytes);
      
      setState(() => _playingRemarkId = 'user_audio');
      await _audioPlayer.play(DeviceFileSource(file.path));
      
      _audioPlayer.onPlayerComplete.listen((_) {
        if (mounted) {
          setState(() => _playingRemarkId = null);
        }
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error playing audio: $e')),
      );
      setState(() => _playingRemarkId = null);
    }
  }

  @override
  void dispose() {
    _audioPlayer.dispose();
    super.dispose();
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
    final ttsProvider = context.watch<TTSProvider>();

    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: Text(languageProvider.t('loading'))),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    if (_error != null || _grievance == null) {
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

    final grievance = _grievance!;
    final description = languageProvider.currentLanguage == 'te' &&
            grievance.descriptionInTelugu != null
        ? grievance.descriptionInTelugu!
        : grievance.description;

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('grievanceDetails')),
        actions: [
          IconButton(
            icon: Icon(ttsProvider.isSpeaking ? Icons.stop : Icons.volume_up),
            onPressed: () {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
              } else {
                final text = '${languageProvider.t('category')}: ${languageProvider.t(grievance.category)}. ${languageProvider.t('description')}: $description. ${languageProvider.t('status')}: ${languageProvider.t(grievance.status)}';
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
            // Status card
            Card(
              color: _getStatusColor(grievance.status).withOpacity(0.1),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    Icon(
                      Icons.info_outline,
                      color: _getStatusColor(grievance.status),
                      size: 32,
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            languageProvider.t('status'),
                            style: const TextStyle(
                              fontSize: 14,
                              color: Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            languageProvider.t(grievance.status),
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              color: _getStatusColor(grievance.status),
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
            
            _buildInfoRow(
              languageProvider.t('category'),
              languageProvider.t(grievance.category),
              Icons.category,
            ),
            
            _buildInfoRow(
              languageProvider.t('priority'),
              languageProvider.t(grievance.priority),
              Icons.flag,
            ),
            
            _buildInfoRow(
              languageProvider.t('village'),
              grievance.village,
              Icons.location_city,
            ),
            
            _buildInfoRow(
              languageProvider.t('address'),
              '${grievance.streetAddress}, ${grievance.addressLine}',
              Icons.location_on,
            ),
            
            _buildInfoRow(
              languageProvider.t('pincode'),
              grievance.pincode,
              Icons.pin_drop,
            ),
            
            const SizedBox(height: 24),
            
            Text(
              languageProvider.t('description'),
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            
            const SizedBox(height: 12),
            
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Text(
                  description,
                  style: const TextStyle(
                    fontSize: 16,
                    height: 1.5,
                  ),
                ),
              ),
            ),
            
            if (grievance.remarks != null && grievance.remarks!.isNotEmpty) ...[
              const SizedBox(height: 24),
              Text(
                'Remarks',
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Text(
                    grievance.remarks!,
                    style: const TextStyle(
                      fontSize: 16,
                      height: 1.5,
                    ),
                  ),
                ),
              ),
            ],
            
            // User's voice note
            if (grievance.audioData != null && grievance.audioData!.isNotEmpty) ...[
              const SizedBox(height: 24),
              Text(
                'Voice Message',
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              Card(
                child: ListTile(
                  leading: const Icon(Icons.audiotrack, color: Colors.blue),
                  title: const Text('Your voice message'),
                  trailing: IconButton(
                    icon: Icon(
                      _playingRemarkId == 'user_audio' ? Icons.stop : Icons.play_arrow,
                      color: _playingRemarkId == 'user_audio' ? Colors.red : Colors.green,
                    ),
                    onPressed: () => _playUserVoiceNote(grievance.audioData!),
                  ),
                ),
              ),
            ],
            
            // Officer Remarks
            if (grievance.officerRemarks.isNotEmpty) ...[
              const SizedBox(height: 24),
              Row(
                children: [
                  const Icon(Icons.support_agent, color: Colors.blue),
                  const SizedBox(width: 8),
                  Text(
                    'Officer Responses',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ...grievance.officerRemarks.map((remark) {
                final remarkId = remark.timestamp.millisecondsSinceEpoch.toString();
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const CircleAvatar(
                              backgroundColor: Colors.blue,
                              child: Icon(Icons.person, color: Colors.white, size: 20),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    remark.officerName ?? 'Officer',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 16,
                                    ),
                                  ),
                                  Text(
                                    '${remark.timestamp.day}/${remark.timestamp.month}/${remark.timestamp.year} ${remark.timestamp.hour}:${remark.timestamp.minute.toString().padLeft(2, '0')}',
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: Colors.grey,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        if (remark.message != null && remark.message!.isNotEmpty) ...[
                          const SizedBox(height: 12),
                          Text(
                            remark.message!,
                            style: const TextStyle(
                              fontSize: 15,
                              height: 1.5,
                            ),
                          ),
                        ],
                        if (remark.voiceNoteData != null && remark.voiceNoteData!.isNotEmpty) ...[
                          const SizedBox(height: 12),
                          Container(
                            decoration: BoxDecoration(
                              color: Colors.blue.shade50,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: ListTile(
                              leading: const Icon(Icons.audiotrack, color: Colors.blue),
                              title: const Text('Voice Response'),
                              trailing: IconButton(
                                icon: Icon(
                                  _playingRemarkId == remarkId ? Icons.stop : Icons.play_arrow,
                                  color: _playingRemarkId == remarkId ? Colors.red : Colors.green,
                                ),
                                onPressed: () => _playVoiceNote(
                                  remarkId,
                                  remark.voiceNoteData!,
                                  remark.voiceNoteMimeType ?? 'audio/mp4',
                                ),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                );
              }).toList(),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Row(
        children: [
          Icon(icon, color: Colors.blue, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 14,
                    color: Colors.grey,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
