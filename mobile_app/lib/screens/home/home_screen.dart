import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/language_provider.dart';
import '../../providers/tts_provider.dart';
import '../../utils/app_router.dart';
import '../schemes/schemes_screen.dart';
import '../grievances/grievances_screen.dart';
import '../profile/profile_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final ttsProvider = context.read<TTSProvider>();
      final languageProvider = context.read<LanguageProvider>();
      final authProvider = context.read<AuthProvider>();
      ttsProvider.speak(
        '${languageProvider.t('welcome')} ${authProvider.user?.name ?? ''}',
        language: languageProvider.currentLanguage,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    final authProvider = context.watch<AuthProvider>();

    final List<Widget> pages = [
      _DashboardPage(),
      const SchemesScreen(),
      const GrievancesScreen(),
      const ProfileScreen(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.t('appName')),
        actions: [
          IconButton(
            icon: const Icon(Icons.chat),
            onPressed: () {
              Navigator.pushNamed(context, AppRouter.aiChat);
            },
          ),
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              Navigator.pushNamed(context, AppRouter.notifications);
            },
          ),
          IconButton(
            icon: const Icon(Icons.language),
            onPressed: () => languageProvider.toggleLanguage(),
          ),
        ],
      ),
      body: pages[_currentIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        items: [
          BottomNavigationBarItem(
            icon: const Icon(Icons.dashboard),
            label: languageProvider.t('dashboard'),
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.receipt_long),
            label: languageProvider.t('schemes'),
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.feedback),
            label: languageProvider.t('grievances'),
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.person),
            label: languageProvider.t('profile'),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {
          Navigator.pushNamed(context, AppRouter.createGrievance);
        },
        icon: const Icon(Icons.add),
        label: Text(languageProvider.t('createGrievance')),
      ),
    );
  }
}

class _DashboardPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final languageProvider = context.watch<LanguageProvider>();
    final authProvider = context.watch<AuthProvider>();

    return SingleChildScrollView(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${languageProvider.t('welcome')}, ${authProvider.user?.name ?? ''}!',
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '${languageProvider.t('village')}: ${authProvider.user?.village ?? ''}',
                      style: const TextStyle(
                        fontSize: 16,
                        color: Colors.grey,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Quick actions
            Text(
              languageProvider.t('keyFeatures'),
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            
            const SizedBox(height: 16),
            
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 16,
              crossAxisSpacing: 16,
              children: [
                _buildQuickAction(
                  context,
                  icon: Icons.receipt_long,
                  title: languageProvider.t('schemes'),
                  color: Colors.blue,
                  onTap: () {
                    Navigator.pushNamed(context, AppRouter.schemes);
                  },
                ),
                _buildQuickAction(
                  context,
                  icon: Icons.feedback,
                  title: languageProvider.t('myGrievances'),
                  color: Colors.orange,
                  onTap: () {
                    Navigator.pushNamed(context, AppRouter.grievances);
                  },
                ),
                _buildQuickAction(
                  context,
                  icon: Icons.add_circle,
                  title: languageProvider.t('createGrievance'),
                  color: Colors.green,
                  onTap: () {
                    Navigator.pushNamed(context, AppRouter.createGrievance);
                  },
                ),
                _buildQuickAction(
                  context,
                  icon: Icons.chat_bubble,
                  title: languageProvider.t('aiChatTitle'),
                  color: Colors.purple,
                  onTap: () {
                    Navigator.pushNamed(context, AppRouter.aiChat);
                  },
                ),
              ],
            ),
            
            const SizedBox(height: 24),
            
            // Recent grievances section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  languageProvider.t('myGrievances'),
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                TextButton(
                  onPressed: () {
                    Navigator.pushNamed(context, AppRouter.grievances);
                  },
                  child: Text(languageProvider.t('viewDetails')),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            Card(
              child: ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Colors.blue,
                  child: Icon(Icons.feedback, color: Colors.white),
                ),
                title: Text(languageProvider.t('noGrievancesYet')),
                subtitle: Text(languageProvider.t('createFirstGrievance')),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  Navigator.pushNamed(context, AppRouter.createGrievance);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickAction(
    BuildContext context, {
    required IconData icon,
    required String title,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Card(
      elevation: 2,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 48, color: color),
              const SizedBox(height: 12),
              Text(
                title,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
