import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIChat from "@/components/AIChat";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Users, FileText, MessageSquare, TrendingUp, CheckCircle, Sparkles, Globe, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const Index = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { t, language } = useLanguage();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const features = [
    {
      icon: Users,
      title: t('villageManagement'),
      description: t('villageManagementDesc'),
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: FileText,
      title: t('governmentSchemes'),
      description: t('governmentSchemesDesc'),
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: MessageSquare,
      title: t('grievancePortal'),
      description: t('grievancePortalDesc'),
      color: "from-orange-500 to-red-500",
    },
    {
      icon: TrendingUp,
      title: t('progressTracking'),
      description: t('progressTrackingDesc'),
      color: "from-green-500 to-emerald-500",
    },
  ];

  const benefits = [
    language === 'en' ? "Easy access to government schemes" : "ప్రభుత్వ పథకాలకు సులభ ప్రవేశం",
    language === 'en' ? "Quick grievance resolution" : "త్వరిత ఫిర్యాదు పరిష్కారం",
    language === 'en' ? "Real-time updates and notifications" : "నిజ సమయ నవీకరణలు మరియు నోటిఫికేషన్లు",
    language === 'en' ? "Transparent governance" : "పారదర్శక పాలన",
    language === 'en' ? "Multi-language support" : "బహుళ-భాషా మద్దతు",
    language === 'en' ? "Secure and reliable platform" : "సురక్షితమైన మరియు నమ్మదగిన వేదిక",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      {/* Hero Section - Modern Design */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-4xl mx-auto">
            {/* Center Content */}
            <div className="space-y-8 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-medium">
                  {language === 'en' ? 'Digital India Initiative' : 'డిజిటల్ ఇండియా చొరవ'}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
                {t('heroTitle')}
              </h1>
              
              <p className="text-lg md:text-xl text-white/90 leading-relaxed">
                {t('heroDescription')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {!isLoggedIn && (
                  <Link to="/signup">
                    <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl hover:shadow-2xl transition-all">
                      <Sparkles className="mr-2 h-5 w-5" />
                      {t('getStarted')}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                )}
                <Link to="/schemes">
                  <Button size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 backdrop-blur-sm">
                    {t('learnMore')}
                  </Button>
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-2 text-white/80">
                  <Shield className="h-5 w-5" />
                  <span className="text-sm">{language === 'en' ? 'Secure Platform' : 'సురక్షిత వేదిక'}</span>
                </div>
                <div className="flex items-center gap-2 text-white/80">
                  <Globe className="h-5 w-5" />
                  <span className="text-sm">{language === 'en' ? 'Multi-Language' : 'బహుళ-భాష'}</span>
                </div>
                <div className="flex items-center gap-2 text-white/80">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm">{language === 'en' ? 'Government Verified' : 'ప్రభుత్వం ధృవీకరించింది'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="w-full h-auto">
            <path fill="#ffffff" fillOpacity="1" d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
          </svg>
        </div>
      </section>

      {/* Features Section - Enhanced Design */}
      <section className="py-20 md:py-32 bg-gradient-to-b from-white to-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                {language === 'en' ? 'Our Features' : 'మా లక్షణాలు'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {t('keyFeatures')}
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              {t('keyFeaturesDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-0 bg-white overflow-hidden"
              >
                <CardHeader className="pb-4">
                  <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section - New */}
      <section className="py-20 md:py-32 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Benefits List */}
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                  {language === 'en' ? 'Why Choose GramMitra?' : 'గ్రామ్‌మిత్రను ఎందుకు ఎంచుకోవాలి?'}
                </h2>
                <p className="text-lg text-muted-foreground">
                  {language === 'en' 
                    ? 'Join thousands of villages transforming rural governance through digital innovation'
                    : 'డిజిటల్ ఆవిష్కరణ ద్వారా గ్రామీణ పాలనను మార్చే వేల గ్రామాలలో చేరండి'}
                </p>
              </div>

              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-white hover:shadow-md transition-shadow">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center mt-1">
                      <CheckCircle className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-foreground font-medium">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Enhanced */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-secondary"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {t('ctaTitle')}
            </h2>
            <p className="text-lg md:text-xl text-white/90 leading-relaxed">
              {t('ctaDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/dashboard">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl hover:shadow-2xl transition-all">
                  <Sparkles className="mr-2 h-5 w-5" />
                  {t('exploreDashboard')}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/schemes">
                <Button size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                  {language === 'en' ? 'View Schemes' : 'పథకాలను చూడండి'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      
      {/* AI Chat Component */}
      <AIChat />
    </div>
  );
};

export default Index;
