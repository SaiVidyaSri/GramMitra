import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:record/record.dart';
import 'package:audioplayers/audioplayers.dart';
import 'package:path_provider/path_provider.dart';
import 'dart:io';
import 'dart:convert';
import '../../providers/auth_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../services/api_service.dart';
import '../../utils/constants.dart';

class CreateGrievanceScreen extends StatefulWidget {
  const CreateGrievanceScreen({super.key});

  @override
  State<CreateGrievanceScreen> createState() => _CreateGrievanceScreenState();
}

class _CreateGrievanceScreenState extends State<CreateGrievanceScreen> {
  final _formKey = GlobalKey<FormState>();
  final _streetAddressController = TextEditingController();
  final _addressLineController = TextEditingController();
  final _pincodeController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _descriptionTeluguController = TextEditingController();
  
  final ApiService _apiService = ApiService();
  final ImagePicker _imagePicker = ImagePicker();
  final AudioRecorder _audioRecorder = AudioRecorder();
  final AudioPlayer _audioPlayer = AudioPlayer();
  
  String _selectedCategory = 'infrastructure';
  String _selectedPriority = 'medium';
  Position? _currentLocation;
  List<File> _images = [];
  String? _audioPath;
  bool _isRecording = false;
  bool _isPlaying = false;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        languageProvider.t('createGrievance'),
        language: languageProvider.currentLanguage,
      );
    });
  }

  @override
  void dispose() {
    _streetAddressController.dispose();
    _addressLineController.dispose();
    _pincodeController.dispose();
    _descriptionController.dispose();
    _descriptionTeluguController.dispose();
    _audioRecorder.dispose();
    _audioPlayer.dispose();
    super.dispose();
  }

  Future<void> _getCurrentLocation() async {
    final status = await Permission.location.request();
    if (status.isGranted) {
      try {
        final position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
        );
        setState(() {
          _currentLocation = position;
        });
        
        if (mounted) {
          final languageProvider = context.read<LanguageProvider>();
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('${languageProvider.t('location')}: ${position.latitude}, ${position.longitude}')),
          );
        }
      } catch (e) {
        if (mounted) {
          final languageProvider = context.read<LanguageProvider>();
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(languageProvider.t('locationPermissionDenied'))),
          );
        }
      }
    }
  }

  Future<void> _pickImage() async {
    final status = await Permission.camera.request();
    if (status.isGranted) {
      final XFile? image = await _imagePicker.pickImage(source: ImageSource.camera);
      if (image != null) {
        setState(() {
          _images.add(File(image.path));
        });
      }
    }
  }

  Future<void> _toggleRecording() async {
    if (_isRecording) {
      final path = await _audioRecorder.stop();
      setState(() {
        _audioPath = path;
        _isRecording = false;
      });
    } else {
      final status = await Permission.microphone.request();
      if (status.isGranted) {
        final path = '${(await getTemporaryDirectory()).path}/recording_${DateTime.now().millisecondsSinceEpoch}.m4a';
        await _audioRecorder.start(RecordConfig(encoder: AudioEncoder.aacLc), path: path);
        setState(() {
          _isRecording = true;
        });
      }
    }
  }

  Future<void> _togglePlayback() async {
    if (_audioPath == null) return;
    
    if (_isPlaying) {
      await _audioPlayer.stop();
      setState(() => _isPlaying = false);
    } else {
      await _audioPlayer.play(DeviceFileSource(_audioPath!));
      setState(() => _isPlaying = true);
      
      _audioPlayer.onPlayerComplete.listen((_) {
        if (mounted) {
          setState(() => _isPlaying = false);
        }
      });
    }
  }

  Future<void> _submitGrievance() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isSubmitting = true;
    });

    final authProvider = context.read<AuthProvider>();
    final languageProvider = context.read<LanguageProvider>();
    final ttsProvider = context.read<TTSProvider>();

    final grievanceData = {
      'name': authProvider.user?.name ?? '',
      'village': authProvider.user?.village ?? '',
      'streetAddress': _streetAddressController.text.trim(),
      'addressLine': _addressLineController.text.trim(),
      'pincode': _pincodeController.text.trim(),
      'category': _selectedCategory,
      'description': _descriptionController.text.trim(),
      'descriptionInTelugu': _descriptionTeluguController.text.trim(),
      'priority': _selectedPriority,
      if (_currentLocation != null) ...{
        'latitude': _currentLocation!.latitude,
        'longitude': _currentLocation!.longitude,
        'location': '${_currentLocation!.latitude}, ${_currentLocation!.longitude}',
      },
    };

    // Add audio data if recorded
    if (_audioPath != null) {
      try {
        final audioFile = File(_audioPath!);
        final audioBytes = await audioFile.readAsBytes();
        grievanceData['audioData'] = base64Encode(audioBytes);
        grievanceData['audioMimeType'] = 'audio/mp4';
      } catch (e) {
        print('Error encoding audio: $e');
      }
    }

    try {
      final response = await _apiService.createGrievance(
        grievanceData,
        authProvider.token ?? '',
      );

      if (!mounted) return;

      setState(() {
        _isSubmitting = false;
      });

      if (response['success']) {
        ttsProvider.speak(
          languageProvider.t('grievanceCreated'),
          language: languageProvider.currentLanguage,
        );
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(languageProvider.t('grievanceCreated')),
            backgroundColor: Colors.green,
          ),
        );
        
        Navigator.pop(context);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(response['message'] ?? languageProvider.t('somethingWentWrong')),
            backgroundColor: Colors.red,
          ),
        );
      }
    } catch (e) {
      setState(() {
        _isSubmitting = false;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(languageProvider.t('networkError')),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('createGrievance')),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Category dropdown
              DropdownButtonFormField<String>(
                value: _selectedCategory,
                decoration: InputDecoration(
                  labelText: languageProvider.t('category'),
                  prefixIcon: const Icon(Icons.category),
                ),
                items: AppConstants.grievanceCategories
                    .map((category) => DropdownMenuItem(
                          value: category,
                          child: Text(languageProvider.t(category)),
                        ))
                    .toList(),
                onChanged: (value) {
                  setState(() {
                    _selectedCategory = value!;
                  });
                },
              ),
              
              const SizedBox(height: 16),
              
              // Priority dropdown
              DropdownButtonFormField<String>(
                value: _selectedPriority,
                decoration: InputDecoration(
                  labelText: languageProvider.t('priority'),
                  prefixIcon: const Icon(Icons.flag),
                ),
                items: AppConstants.priorityLevels
                    .map((priority) => DropdownMenuItem(
                          value: priority,
                          child: Text(languageProvider.t(priority)),
                        ))
                    .toList(),
                onChanged: (value) {
                  setState(() {
                    _selectedPriority = value!;
                  });
                },
              ),
              
              const SizedBox(height: 16),
              
              // Street address
              TextFormField(
                controller: _streetAddressController,
                decoration: InputDecoration(
                  labelText: languageProvider.t('address'),
                  prefixIcon: const Icon(Icons.location_on),
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return languageProvider.t('addressRequired');
                  }
                  return null;
                },
              ),
              
              const SizedBox(height: 16),
              
              // Address line
              TextFormField(
                controller: _addressLineController,
                decoration: InputDecoration(
                  labelText: '${languageProvider.t('address')} 2',
                ),
              ),
              
              const SizedBox(height: 16),
              
              // Pincode
              TextFormField(
                controller: _pincodeController,
                decoration: InputDecoration(
                  labelText: languageProvider.t('pincode'),
                  prefixIcon: const Icon(Icons.pin_drop),
                ),
                keyboardType: TextInputType.number,
                maxLength: 6,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return languageProvider.t('pincodeRequired');
                  }
                  if (value.length != 6) {
                    return 'Pincode must be 6 digits';
                  }
                  return null;
                },
              ),
              
              const SizedBox(height: 16),
              
              // Description in English
              TextFormField(
                controller: _descriptionController,
                decoration: InputDecoration(
                  labelText: '${languageProvider.t('description')} (English)',
                  prefixIcon: const Icon(Icons.description),
                ),
                maxLines: 4,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return languageProvider.t('descriptionRequired');
                  }
                  return null;
                },
              ),
              
              const SizedBox(height: 16),
              
              // Description in Telugu
              TextFormField(
                controller: _descriptionTeluguController,
                decoration: InputDecoration(
                  labelText: '${languageProvider.t('description')} (Telugu)',
                  prefixIcon: const Icon(Icons.description),
                ),
                maxLines: 4,
              ),
              
              const SizedBox(height: 24),
              
              // Action buttons
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _getCurrentLocation,
                      icon: const Icon(Icons.my_location),
                      label: Text(languageProvider.t('detectLocation')),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _pickImage,
                      icon: const Icon(Icons.camera_alt),
                      label: Text(languageProvider.t('addPhoto')),
                    ),
                  ),
                ],
              ),
              
              const SizedBox(height: 16),
              
              // Record voice button
              ElevatedButton.icon(
                onPressed: _toggleRecording,
                icon: Icon(_isRecording ? Icons.stop : Icons.mic),
                label: Text(
                  _isRecording
                      ? languageProvider.t('stopRecording')
                      : languageProvider.t('recordVoice'),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: _isRecording ? Colors.red : null,
                ),
              ),
              
              if (_currentLocation != null) ...[
                const SizedBox(height: 16),
                Card(
                  child: ListTile(
                    leading: const Icon(Icons.check_circle, color: Colors.green),
                    title: Text(languageProvider.t('location')),
                    subtitle: Text(
                      '${_currentLocation!.latitude.toStringAsFixed(4)}, ${_currentLocation!.longitude.toStringAsFixed(4)}',
                    ),
                  ),
                ),
              ],
              
              if (_images.isNotEmpty) ...[
                const SizedBox(height: 16),
                Text('${languageProvider.t('attachments')} (${_images.length})'),
                const SizedBox(height: 8),
                SizedBox(
                  height: 100,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    itemCount: _images.length,
                    itemBuilder: (context, index) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 8.0),
                        child: Stack(
                          children: [
                            Image.file(
                              _images[index],
                              height: 100,
                              width: 100,
                              fit: BoxFit.cover,
                            ),
                            Positioned(
                              top: 0,
                              right: 0,
                              child: IconButton(
                                icon: const Icon(Icons.close, color: Colors.red),
                                onPressed: () {
                                  setState(() {
                                    _images.removeAt(index);
                                  });
                                },
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              ],
              
              if (_audioPath != null) ...[
                const SizedBox(height: 16),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(12.0),
                    child: Column(
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.audiotrack, color: Colors.blue),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                languageProvider.t('voiceNote'),
                                style: const TextStyle(fontWeight: FontWeight.w600),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            ElevatedButton.icon(
                              onPressed: _togglePlayback,
                              icon: Icon(_isPlaying ? Icons.stop : Icons.play_arrow),
                              label: Text(_isPlaying ? 'Stop' : 'Play'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: _isPlaying ? Colors.orange : Colors.green,
                              ),
                            ),
                            const SizedBox(width: 12),
                            OutlinedButton.icon(
                              onPressed: () {
                                setState(() {
                                  _audioPath = null;
                                  _isPlaying = false;
                                });
                                _audioPlayer.stop();
                              },
                              icon: const Icon(Icons.delete, color: Colors.red),
                              label: const Text('Delete', style: TextStyle(color: Colors.red)),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ],
              
              const SizedBox(height: 32),
              
              // Submit button
              ElevatedButton(
                onPressed: _isSubmitting ? null : _submitGrievance,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: _isSubmitting
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          color: Colors.white,
                          strokeWidth: 2,
                        ),
                      )
                    : Text(languageProvider.t('submitGrievance')),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
