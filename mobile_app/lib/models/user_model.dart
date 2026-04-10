class User {
  final String id;
  final String name;
  final String email;
  final String village;
  final DateTime createdAt;

  User({
    required this.id,
    required this.name,
    required this.email,
    required this.village,
    required this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id'] ?? json['id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      village: json['village'] ?? '',
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'village': village,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
