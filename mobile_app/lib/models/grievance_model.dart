class OfficerRemark {
  final String officerId;
  final String? officerName;
  final String? message;
  final String? voiceNoteData;
  final String? voiceNoteMimeType;
  final DateTime timestamp;

  OfficerRemark({
    required this.officerId,
    this.officerName,
    this.message,
    this.voiceNoteData,
    this.voiceNoteMimeType,
    required this.timestamp,
  });

  factory OfficerRemark.fromJson(Map<String, dynamic> json) {
    return OfficerRemark(
      officerId: json['officerId'] ?? '',
      officerName: json['officerName'],
      message: json['message'],
      voiceNoteData: json['voiceNote']?['data'],
      voiceNoteMimeType: json['voiceNote']?['mimeType'],
      timestamp: json['timestamp'] != null
          ? DateTime.parse(json['timestamp'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'officerId': officerId,
      'officerName': officerName,
      'message': message,
      'voiceNote': (voiceNoteData != null && voiceNoteMimeType != null)
          ? {'data': voiceNoteData, 'mimeType': voiceNoteMimeType}
          : null,
      'timestamp': timestamp.toIso8601String(),
    };
  }
}

class Grievance {
  final String id;
  final String userId;
  final String name;
  final String village;
  final String streetAddress;
  final String addressLine;
  final String pincode;
  final String category;
  final String description;
  final String? descriptionInTelugu;
  final String? audioData;
  final String? audioMimeType;
  final List<String> images;
  final String? location;
  final double? latitude;
  final double? longitude;
  final String status;
  final String priority;
  final String? assignedTo;
  final String? remarks;
  final List<OfficerRemark> officerRemarks;
  final DateTime createdAt;
  final DateTime? updatedAt;

  Grievance({
    required this.id,
    required this.userId,
    required this.name,
    required this.village,
    required this.streetAddress,
    required this.addressLine,
    required this.pincode,
    required this.category,
    required this.description,
    this.descriptionInTelugu,
    this.audioData,
    this.audioMimeType,
    required this.images,
    this.location,
    this.latitude,
    this.longitude,
    required this.status,
    required this.priority,
    this.assignedTo,
    this.remarks,
    this.officerRemarks = const [],
    required this.createdAt,
    this.updatedAt,
  });

  factory Grievance.fromJson(Map<String, dynamic> json) {
    // Handle userId which can be either a String or a nested object with _id
    String getUserId() {
      final userIdField = json['userId'];
      if (userIdField is String) {
        return userIdField;
      } else if (userIdField is Map) {
        return userIdField['_id'] ?? '';
      }
      return '';
    }
    
    // Handle location coordinates
    double? getLat() {
      final loc = json['location'];
      if (loc is Map && loc['coordinates'] is List) {
        final coords = loc['coordinates'] as List;
        if (coords.length >= 2 && coords[1] != null) {
          return (coords[1] as num).toDouble();
        }
      }
      return json['latitude']?.toDouble();
    }
    
    double? getLng() {
      final loc = json['location'];
      if (loc is Map && loc['coordinates'] is List) {
        final coords = loc['coordinates'] as List;
        if (coords.length >= 2 && coords[0] != null) {
          return (coords[0] as num).toDouble();
        }
      }
      return json['longitude']?.toDouble();
    }
    
    return Grievance(
      id: json['_id'] ?? json['id'] ?? '',
      userId: getUserId(),
      name: json['name'] ?? '',
      village: json['village'] ?? '',
      streetAddress: json['streetAddress'] ?? '',
      addressLine: json['addressLine'] ?? '',
      pincode: json['pincode'] ?? '',
      category: json['category'] ?? 'other',
      description: json['description'] ?? '',
      descriptionInTelugu: json['descriptionInTelugu'],
      audioData: json['audioData'],
      audioMimeType: json['audioMimeType'],
      images: json['images'] != null ? List<String>.from(json['images']) : [],
      location: json['location']?.toString(),
      latitude: getLat(),
      longitude: getLng(),
      status: json['status'] ?? 'pending',
      priority: json['priority'] ?? 'medium',
      assignedTo: json['assignedTo'],
      remarks: json['remarks'],
      officerRemarks: json['officerRemarks'] != null
          ? (json['officerRemarks'] as List)
              .map((remark) => OfficerRemark.fromJson(remark))
              .toList()
          : [],
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
      updatedAt: json['updatedAt'] != null ? DateTime.parse(json['updatedAt']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'userId': userId,
      'name': name,
      'village': village,
      'streetAddress': streetAddress,
      'addressLine': addressLine,
      'pincode': pincode,
      'category': category,
      'description': description,
      'descriptionInTelugu': descriptionInTelugu,
      'audioData': audioData,
      'audioMimeType': audioMimeType,
      'images': images,
      'location': location,
      'latitude': latitude,
      'longitude': longitude,
      'status': status,
      'priority': priority,
      'assignedTo': assignedTo,
      'remarks': remarks,
      'officerRemarks': officerRemarks.map((remark) => remark.toJson()).toList(),
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }
}
