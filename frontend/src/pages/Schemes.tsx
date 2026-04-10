import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Leaf, Home, Wallet, GraduationCap, Volume2, VolumeX, FileText, CheckCircle, FileCheck, HelpCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScrollArea } from "@/components/ui/scroll-area";

const Schemes = () => {
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<number | null>(null);
  const [playingDialog, setPlayingDialog] = useState(false);
  const [showVoiceSetupDialog, setShowVoiceSetupDialog] = useState(false);
  const { language, t } = useLanguage();

  // Load voices when component mounts
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoicesLoaded(true);
        console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
      }
    };

    // Load voices initially
    loadVoices();

    // Some browsers load voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Retry after a delay to ensure voices are loaded
    setTimeout(loadVoices, 100);
    setTimeout(loadVoices, 500);
    setTimeout(loadVoices, 1000);
  }, []);

  const schemes = [
    {
      title: t('pmKisan'),
      category: t('agriculture'),
      description: t('pmKisanDesc'),
      benefit: t('pmKisanBenefit'),
      status: t('active'),
      icon: Leaf,
      fullDescription: t('pmKisanFullDesc'),
      eligibility: t('pmKisanEligibility'),
      howToApply: t('pmKisanHowToApply'),
      documents: t('pmKisanDocuments'),
    },
    {
      title: t('pmAwas'),
      category: t('housing'),
      description: t('pmAwasDesc'),
      benefit: t('pmAwasBenefit'),
      status: t('active'),
      icon: Home,
      fullDescription: t('pmAwasFullDesc'),
      eligibility: t('pmAwasEligibility'),
      howToApply: t('pmAwasHowToApply'),
      documents: t('pmAwasDocuments'),
    },
    {
      title: t('janDhan'),
      category: t('financial'),
      description: t('janDhanDesc'),
      benefit: t('janDhanBenefit'),
      status: t('active'),
      icon: Wallet,
      fullDescription: t('janDhanFullDesc'),
      eligibility: t('janDhanEligibility'),
      howToApply: t('janDhanHowToApply'),
      documents: t('janDhanDocuments'),
    },
    {
      title: t('betiPadhao'),
      category: t('education'),
      description: t('betiPadhaoDesc'),
      benefit: t('betiPadhaoBenefit'),
      status: t('active'),
      icon: GraduationCap,
      fullDescription: t('betiPadhaoFullDesc'),
      eligibility: t('betiPadhaoEligibility'),
      howToApply: t('betiPadhaoHowToApply'),
      documents: t('betiPadhaoDocuments'),
    },
  ];

  const speakText = (text: string, index: number) => {
    // Stop any currently playing speech
    window.speechSynthesis.cancel();

    if (playingIndex === index) {
      // If clicking the same button, stop playing
      setPlayingIndex(null);
      return;
    }

    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    try {
      // Get available voices - force reload
      let voices = window.speechSynthesis.getVoices();
      
      // If no voices, wait and try again
      if (voices.length === 0) {
        setTimeout(() => {
          voices = window.speechSynthesis.getVoices();
          continueSpeak(voices);
        }, 100);
      } else {
        continueSpeak(voices);
      }

      function continueSpeak(voices: SpeechSynthesisVoice[]) {
        console.log(`Total voices available: ${voices.length}`);
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set language based on current language setting
        if (language === 'te') {
          utterance.lang = 'te-IN'; // Telugu
          
          // Try to find a Telugu voice
          const teluguVoices = voices.filter(voice => 
            voice.lang.includes('te') || 
            voice.lang.includes('TE') ||
            voice.name.toLowerCase().includes('telugu')
          );
          
          console.log('Telugu voices found:', teluguVoices.length);
          
          if (teluguVoices.length > 0) {
            utterance.voice = teluguVoices[0];
            console.log('Using Telugu voice:', teluguVoices[0].name, teluguVoices[0].lang);
          } else {
            console.log('No Telugu voice found. Available languages:', 
              [...new Set(voices.map(v => v.lang))].join(', ')
            );
            setShowVoiceSetupDialog(true);
            setPlayingIndex(null);
            return; // Don't play without Telugu voice
          }
        } else {
          utterance.lang = 'en-IN'; // Indian English
          
          // Try to find an Indian English voice
          const englishVoices = voices.filter(voice => 
            voice.lang.startsWith('en')
          );
          
          const indianEnglishVoice = englishVoices.find(voice => 
            voice.lang === 'en-IN' || voice.lang === 'en_IN'
          );
          
          if (indianEnglishVoice) {
            utterance.voice = indianEnglishVoice;
            console.log('Using Indian English voice:', indianEnglishVoice.name);
          } else if (englishVoices.length > 0) {
            utterance.voice = englishVoices[0];
            console.log('Using English voice:', englishVoices[0].name);
          }
        }
        
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        utterance.onstart = () => {
          setPlayingIndex(index);
          console.log('Speech started');
        };
        
        utterance.onend = () => {
          setPlayingIndex(null);
          console.log('Speech ended');
        };
        
        utterance.onerror = (event) => {
          setPlayingIndex(null);
          console.error('Speech error:', event.error, event);
          
          if (event.error === 'not-allowed') {
            toast.error("Please allow audio playback in your browser settings");
          } else if (event.error === 'network') {
            toast.error("Network error. Please check your connection.");
          } else {
            toast.error(`Audio error: ${event.error}. Please try again.`);
          }
        };

        console.log('Starting speech synthesis...');
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Speech synthesis exception:', error);
      toast.error("Unable to play audio. Please try again.");
      setPlayingIndex(null);
    }
  };

  const handleListen = (scheme: typeof schemes[0], index: number) => {
    const textToSpeak = `${scheme.title}. ${scheme.category}. ${scheme.description}. ${t('benefit')}: ${scheme.benefit}`;
    speakText(textToSpeak, index);
  };

  const handleListenDetails = (scheme: typeof schemes[0]) => {
    // Stop any currently playing speech
    window.speechSynthesis.cancel();

    if (playingDialog) {
      // If clicking the same button, stop playing
      setPlayingDialog(false);
      return;
    }

    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    try {
      // Get available voices
      let voices = window.speechSynthesis.getVoices();
      
      // If no voices, wait and try again
      if (voices.length === 0) {
        setTimeout(() => {
          voices = window.speechSynthesis.getVoices();
          continueSpeak(voices);
        }, 100);
      } else {
        continueSpeak(voices);
      }

      function continueSpeak(voices: SpeechSynthesisVoice[]) {
        const detailsText = `
          ${scheme.title}. ${scheme.category}.
          ${t('aboutScheme')}: ${scheme.fullDescription}
          ${t('eligibilityCriteria')}: ${scheme.eligibility}
          ${t('howToApply')}: ${scheme.howToApply}
          ${t('requiredDocuments')}: ${scheme.documents}
          ${t('benefit')}: ${scheme.benefit}
        `;
        
        const utterance = new SpeechSynthesisUtterance(detailsText);
        
        // Set language based on current language setting
        if (language === 'te') {
          utterance.lang = 'te-IN';
          const teluguVoices = voices.filter(voice => 
            voice.lang.includes('te') || 
            voice.lang.includes('TE') ||
            voice.name.toLowerCase().includes('telugu')
          );
          
          if (teluguVoices.length > 0) {
            utterance.voice = teluguVoices[0];
          } else {
            setShowVoiceSetupDialog(true);
            setPlayingDialog(false);
            return; // Don't play without Telugu voice
          }
        } else {
          utterance.lang = 'en-IN';
          const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
          const indianEnglishVoice = englishVoices.find(voice => 
            voice.lang === 'en-IN' || voice.lang === 'en_IN'
          );
          
          if (indianEnglishVoice) {
            utterance.voice = indianEnglishVoice;
          } else if (englishVoices.length > 0) {
            utterance.voice = englishVoices[0];
          }
        }
        
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        utterance.onstart = () => {
          setPlayingDialog(true);
        };
        
        utterance.onend = () => {
          setPlayingDialog(false);
        };
        
        utterance.onerror = (event) => {
          setPlayingDialog(false);
          console.error('Speech error:', event.error, event);
          
          if (event.error === 'not-allowed') {
            toast.error("Please allow audio playback in your browser settings");
          } else if (event.error === 'network') {
            toast.error("Network error. Please check your connection.");
          } else {
            toast.error(`Audio error: ${event.error}. Please try again.`);
          }
        };

        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Speech synthesis exception:', error);
      toast.error("Unable to play audio. Please try again.");
      setPlayingDialog(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('schemesTitle')}</h1>
          <p className="text-muted-foreground">{t('schemesDescription')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((scheme, index) => (
            <Card key={index} className="hover:shadow-lg transition-all hover:scale-[1.02]">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <scheme.icon className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="default" className="bg-primary">{scheme.status}</Badge>
                </div>
                <CardTitle className="text-foreground">{scheme.title}</CardTitle>
                <CardDescription>{scheme.category}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{scheme.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">{t('benefit')}</p>
                    <p className="text-sm font-semibold text-foreground">{scheme.benefit}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleListen(scheme, index)}
                      className="flex items-center gap-1"
                    >
                      {playingIndex === index ? (
                        <>
                          <VolumeX className="h-4 w-4" />
                          {t('stop')}
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4" />
                          {t('listen')}
                        </>
                      )}
                    </Button>
                    
                    <Dialog onOpenChange={(open) => {
                      if (!open) {
                        window.speechSynthesis.cancel();
                        setPlayingDialog(false);
                      }
                    }}>
                      <DialogTrigger asChild>
                        <Button size="sm" onClick={() => setSelectedScheme(index)}>
                          {t('learnMoreBtn')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[85vh]">
                        <DialogHeader>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <scheme.icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <DialogTitle className="text-2xl">{scheme.title}</DialogTitle>
                              <DialogDescription>{scheme.category}</DialogDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleListenDetails(scheme)}
                              className="flex items-center gap-2"
                            >
                              {playingDialog ? (
                                <>
                                  <VolumeX className="h-4 w-4" />
                                  {t('stopListening')}
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-4 w-4" />
                                  {t('listenToDetails')}
                                </>
                              )}
                            </Button>
                            <Badge variant="default" className="bg-primary">{scheme.status}</Badge>
                          </div>
                        </DialogHeader>
                        
                        <ScrollArea className="pr-4 max-h-[calc(85vh-200px)]">
                          <div className="space-y-6 pt-4">
                            {/* About the Scheme */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 mb-3">
                                <FileText className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">{t('aboutScheme')}</h3>
                              </div>
                              <p className="text-muted-foreground leading-relaxed pl-7">
                                {scheme.fullDescription}
                              </p>
                            </div>

                            {/* Eligibility Criteria */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 mb-3">
                                <CheckCircle className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">{t('eligibilityCriteria')}</h3>
                              </div>
                              <p className="text-muted-foreground leading-relaxed pl-7">
                                {scheme.eligibility}
                              </p>
                            </div>

                            {/* How to Apply */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 mb-3">
                                <FileCheck className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">{t('howToApply')}</h3>
                              </div>
                              <p className="text-muted-foreground leading-relaxed pl-7">
                                {scheme.howToApply}
                              </p>
                            </div>

                            {/* Required Documents */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 mb-3">
                                <FileText className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">{t('requiredDocuments')}</h3>
                              </div>
                              <p className="text-muted-foreground leading-relaxed pl-7">
                                {scheme.documents}
                              </p>
                            </div>

                            {/* Benefit Information */}
                            <div className="space-y-2 bg-primary/5 p-4 rounded-lg">
                              <h3 className="text-sm font-medium text-primary">{t('benefit')}</h3>
                              <p className="text-xl font-bold text-foreground">
                                {scheme.benefit}
                              </p>
                            </div>
                          </div>
                        </ScrollArea>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <Footer />

      {/* Voice Setup Help Dialog */}
      <AlertDialog open={showVoiceSetupDialog} onOpenChange={setShowVoiceSetupDialog}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl">
              <HelpCircle className="h-6 w-6 text-primary" />
              {t('voiceSetupHelp')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left space-y-4 pt-4">
              <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-amber-900 dark:text-amber-100 font-medium">
                  {t('teluguVoiceNotInstalled')}
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                <p className="font-semibold text-foreground text-base text-red-600 dark:text-red-400">
                  {t('installTeluguVoice')}
                </p>
                
                <div className="space-y-4 mt-4">
                  {/* Option 1: Use English */}
                  <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2 flex items-center gap-2">
                      <Volume2 className="h-4 w-4" />
                      {t('voiceAlternative1')}
                    </h4>
                    <p className="text-sm text-green-800 dark:text-green-200">
                      {t('voiceAlternative1Desc')}
                    </p>
                  </div>

                  {/* Option 2: Upgrade Windows */}
                  <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      {t('voiceAlternative2')}
                    </h4>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      {t('voiceAlternative2Desc')}
                    </p>
                  </div>

                  {/* Option 3: Read text */}
                  <div className="bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                    <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                      {t('voiceAlternative3')}
                    </h4>
                    <p className="text-sm text-purple-800 dark:text-purple-200">
                      {t('voiceAlternative3Desc')}
                    </p>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mt-4">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>ℹ️ {t('voiceNote')}</strong>
                  </p>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <Button
              onClick={() => {
                setShowVoiceSetupDialog(false);
                // Close dialog, user can switch to English manually
              }}
              variant="outline"
            >
              {t('closeDialog')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Schemes;
