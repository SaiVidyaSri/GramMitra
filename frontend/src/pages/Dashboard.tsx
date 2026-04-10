import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

const Dashboard = () => {
  const { t } = useLanguage();

  const recentActivities = [
    { village: "Rampur", activity: "New scheme registration", time: "2 hours ago" },
    { village: "Shivganj", activity: "Grievance resolved", time: "4 hours ago" },
    { village: "Sultanpur", activity: "Community meeting scheduled", time: "1 day ago" },
    { village: "Madhavpur", activity: "Document uploaded", time: "2 days ago" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('dashboardTitle')}</h1>
          <p className="text-muted-foreground">{t('dashboardDescription')}</p>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>{t('recentActivities')}</CardTitle>
            <CardDescription>{t('latestUpdates')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{activity.village}</p>
                    <p className="text-sm text-muted-foreground">{activity.activity}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
