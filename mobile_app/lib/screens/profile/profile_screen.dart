import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../utils/app_router.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      ttsProvider.speak(
        languageProvider.t('myProfile'),
        language: languageProvider.currentLanguage,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = context.watch<AuthProvider>();
    final languageProvider = context.watch<LanguageProvider>();
    final ttsProvider = context.watch<TTSProvider>();
    final user = authProvider.user;

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('myProfile')),
        actions: [
          IconButton(
            icon: Icon(ttsProvider.isSpeaking ? Icons.stop : Icons.volume_up),
            onPressed: () {
              if (ttsProvider.isSpeaking) {
                ttsProvider.stop();
              } else {
                final text = '''
                  ${languageProvider.t('name')}: ${user?.name}. 
                  ${languageProvider.t('email')}: ${user?.email}. 
                  ${languageProvider.t('village')}: ${user?.village}.
                ''';
                ttsProvider.speak(text, language: languageProvider.currentLanguage);
              }
            },
          ),
        ],
      ),
      body: user == null
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                children: [
                  // Profile Picture
                  CircleAvatar(
                    radius: 60,
                    backgroundColor: Theme.of(context).primaryColor,
                    child: Text(
                      user.name.isNotEmpty
                          ? user.name[0].toUpperCase()
                          : '?',
                      style: const TextStyle(
                        fontSize: 48,
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),

                  // User Info Card
                  Card(
                    elevation: 2,
                    child: Padding(
                      padding: const EdgeInsets.all(20.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            languageProvider.t('personalInformation'),
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const Divider(height: 24),
                          _buildInfoRow(
                            context,
                            Icons.person,
                            languageProvider.t('name'),
                            user.name,
                          ),
                          const SizedBox(height: 16),
                          _buildInfoRow(
                            context,
                            Icons.email,
                            languageProvider.t('email'),
                            user.email,
                          ),
                          const SizedBox(height: 16),
                          _buildInfoRow(
                            context,
                            Icons.location_city,
                            languageProvider.t('village'),
                            user.village,
                          ),
                          const SizedBox(height: 16),
                          _buildInfoRow(
                            context,
                            Icons.badge,
                            'User ID',
                            user.id.length > 12 ? user.id.substring(0, 12) + '...' : user.id,
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Actions Card
                  Card(
                    elevation: 2,
                    child: Column(
                      children: [
                        ListTile(
                          leading: const Icon(Icons.list),
                          title: Text(languageProvider.t('myGrievances')),
                          subtitle: Text(languageProvider.currentLanguage == 'en'
                              ? 'View your submitted grievances'
                              : 'మీరు సమర్పించిన ఫిర్యాదులను చూడండి'),
                          trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                          onTap: () {
                            Navigator.pushNamed(context, AppRouter.grievances);
                          },
                        ),
                        const Divider(height: 1),
                        ListTile(
                          leading: const Icon(Icons.language),
                          title: Text(languageProvider.t('language')),
                          subtitle: Text(
                            languageProvider.currentLanguage == 'en'
                                ? 'English'
                                : 'తెలుగు',
                          ),
                          trailing: Switch(
                            value: languageProvider.currentLanguage == 'te',
                            onChanged: (value) {
                              languageProvider.setLanguage(value ? 'te' : 'en');
                            },
                          ),
                        ),
                        const Divider(height: 1),
                        ListTile(
                          leading: const Icon(Icons.dark_mode),
                          title: Text(languageProvider.t('darkMode')),
                          trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                          onTap: () {
                            // Theme toggle can be implemented
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(languageProvider.currentLanguage == 'en'
                                    ? 'Theme settings coming soon'
                                    : 'థీమ్ సెట్టింగ్‌లు త్వరలో వస్తాయి'),
                              ),
                            );
                          },
                        ),
                        const Divider(height: 1),
                        ListTile(
                          leading: const Icon(Icons.info),
                          title: Text(languageProvider.t('aboutUs')),
                          trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                          onTap: () {
                            _showAboutDialog(context, languageProvider);
                          },
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Logout Button
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => _handleLogout(context),
                      icon: const Icon(Icons.logout),
                      label: Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Text(
                          languageProvider.t('logout'),
                          style: const TextStyle(fontSize: 16),
                        ),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.red,
                        foregroundColor: Colors.white,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                ],
              ),
            ),
    );
  }

  Widget _buildInfoRow(
    BuildContext context,
    IconData icon,
    String label,
    String value,
  ) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Theme.of(context).primaryColor),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: const TextStyle(
                  fontSize: 12,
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
    );
  }

  void _showAboutDialog(BuildContext context, LanguageProvider languageProvider) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(languageProvider.t('aboutUs')),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              languageProvider.currentLanguage == 'en'
                  ? 'GramMitra - Empowering Rural India'
                  : 'గ్రామ్‌మిత్ర - గ్రామీణ భారతదేశాన్ని శక్తివంతం చేస్తోంది',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Text(
              languageProvider.currentLanguage == 'en'
                  ? 'A digital platform connecting villages with government services, schemes, and development programs.'
                  : 'గ్రామాలను ప్రభుత్వ సేవలు, పథకాలు మరియు అభివృద్ధి కార్యక్రమాలతో అనుసంధానించే డిజిటల్ ప్లాట్‌ఫారమ్.',
            ),
            const SizedBox(height: 12),
            Text('${languageProvider.t('version')}: 1.0.0'),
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

  Future<void> _handleLogout(BuildContext context) async {
    final languageProvider = context.read<LanguageProvider>();
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(languageProvider.t('logout')),
        content: Text(
          languageProvider.currentLanguage == 'en'
              ? 'Are you sure you want to logout?'
              : 'మీరు లాగ్అవుట్ చేయాలనుకుంటున్నారా?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(languageProvider.t('cancel')),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(languageProvider.t('logout')),
          ),
        ],
      ),
    );

    if (confirmed == true && context.mounted) {
      await context.read<AuthProvider>().logout();
      if (context.mounted) {
        Navigator.pushReplacementNamed(context, AppRouter.login);
      }
    }
  }
}
