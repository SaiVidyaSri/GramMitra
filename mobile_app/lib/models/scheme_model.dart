class Scheme {
  final String id;
  final String name;
  final String nameInTelugu;
  final String description;
  final String descriptionInTelugu;
  final String category;
  final String benefit;
  final String benefitInTelugu;
  final String eligibility;
  final String eligibilityInTelugu;
  final String howToApply;
  final String howToApplyInTelugu;
  final String documents;
  final String documentsInTelugu;
  final bool isActive;
  final DateTime createdAt;

  Scheme({
    required this.id,
    required this.name,
    required this.nameInTelugu,
    required this.description,
    required this.descriptionInTelugu,
    required this.category,
    required this.benefit,
    required this.benefitInTelugu,
    required this.eligibility,
    required this.eligibilityInTelugu,
    required this.howToApply,
    required this.howToApplyInTelugu,
    required this.documents,
    required this.documentsInTelugu,
    required this.isActive,
    required this.createdAt,
  });

  factory Scheme.fromJson(Map<String, dynamic> json) {
    // Helper function to join array items or return empty string
    String joinArray(dynamic value) {
      if (value == null) return '';
      if (value is List) {
        return value.join(', ');
      }
      return value.toString();
    }

    return Scheme(
      id: json['_id'] ?? json['id'] ?? '',
      name: json['title'] ?? json['name'] ?? '',
      nameInTelugu: json['titleInTelugu'] ?? json['nameInTelugu'] ?? '',
      description: json['description'] ?? '',
      descriptionInTelugu: json['descriptionInTelugu'] ?? '',
      category: json['category'] ?? 'other',
      benefit: json['benefits'] ?? json['benefit'] ?? '',
      benefitInTelugu: json['benefitsInTelugu'] ?? json['benefitInTelugu'] ?? '',
      eligibility: json['eligibilityCriteria'] ?? json['eligibility'] ?? '',
      eligibilityInTelugu: json['eligibilityCriteriaInTelugu'] ?? json['eligibilityInTelugu'] ?? '',
      howToApply: json['howToApply'] ?? '',
      howToApplyInTelugu: json['howToApplyInTelugu'] ?? '',
      documents: joinArray(json['documentsRequired'] ?? json['documents']),
      documentsInTelugu: joinArray(json['documentsRequiredInTelugu'] ?? json['documentsInTelugu']),
      isActive: json['status'] == 'active' || json['isActive'] == true,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'nameInTelugu': nameInTelugu,
      'description': description,
      'descriptionInTelugu': descriptionInTelugu,
      'category': category,
      'benefit': benefit,
      'benefitInTelugu': benefitInTelugu,
      'eligibility': eligibility,
      'eligibilityInTelugu': eligibilityInTelugu,
      'howToApply': howToApply,
      'howToApplyInTelugu': howToApplyInTelugu,
      'documents': documents,
      'documentsInTelugu': documentsInTelugu,
      'isActive': isActive,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
