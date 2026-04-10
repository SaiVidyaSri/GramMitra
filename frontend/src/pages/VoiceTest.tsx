import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";
import Navbar from "@/components/Navbar";

const VoiceTest = () => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      console.log('Loaded voices:', availableVoices.length);
    };

    loadVoices();
    
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    setTimeout(loadVoices, 100);
  }, []);

  const testVoice = (voice: SpeechSynthesisVoice) => {
    window.speechSynthesis.cancel();
    
    if (playing === voice.name) {
      setPlaying(null);
      return;
    }

    const text = voice.lang.includes('te') 
      ? 'నమస్కారం. ఇది తెలుగు పరీక్ష. ప్రభుత్వ పథకాల గురించి తెలుసుకోండి.'
      : 'Hello. This is a test. Welcome to GramMitra.';

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.85;

    utterance.onstart = () => setPlaying(voice.name);
    utterance.onend = () => setPlaying(null);
    utterance.onerror = () => setPlaying(null);

    window.speechSynthesis.speak(utterance);
  };

  const teluguVoices = voices.filter(v => 
    v.lang.includes('te') || 
    v.lang.includes('TE') ||
    v.name.toLowerCase().includes('telugu')
  );

  const englishVoices = voices.filter(v => 
    v.lang.startsWith('en')
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Voice Testing Tool</h1>
          <p className="text-muted-foreground">
            Test available text-to-speech voices on your system
          </p>
        </div>

        <div className="space-y-6">
          {/* Telugu Voices */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Telugu Voices (తెలుగు)
                <span className="text-sm font-normal text-muted-foreground">
                  {teluguVoices.length} found
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {teluguVoices.length === 0 ? (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    ⚠️ No Telugu voices found. Please install Telugu language pack from Windows Settings.
                  </p>
                  <p className="text-xs text-yellow-700 mt-2">
                    Settings → Time & Language → Language → Add Telugu
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {teluguVoices.map((voice) => (
                    <div 
                      key={voice.name} 
                      className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{voice.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {voice.lang} • {voice.localService ? 'Local' : 'Remote'}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={playing === voice.name ? "destructive" : "outline"}
                        onClick={() => testVoice(voice)}
                      >
                        <Volume2 className="h-4 w-4 mr-1" />
                        {playing === voice.name ? 'Stop' : 'Test'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* English Voices */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                English Voices
                <span className="text-sm font-normal text-muted-foreground">
                  {englishVoices.length} found
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {englishVoices.slice(0, 10).map((voice) => (
                  <div 
                    key={voice.name} 
                    className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{voice.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {voice.lang} • {voice.localService ? 'Local' : 'Remote'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={playing === voice.name ? "destructive" : "outline"}
                      onClick={() => testVoice(voice)}
                    >
                      <Volume2 className="h-4 w-4 mr-1" />
                      {playing === voice.name ? 'Stop' : 'Test'}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* All Voices Summary */}
          <Card>
            <CardHeader>
              <CardTitle>System Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><strong>Total Voices:</strong> {voices.length}</p>
                <p><strong>Telugu Voices:</strong> {teluguVoices.length}</p>
                <p><strong>English Voices:</strong> {englishVoices.length}</p>
                <p><strong>Browser:</strong> {navigator.userAgent.split(' ').slice(-1)}</p>
                <p><strong>TTS Support:</strong> {'speechSynthesis' in window ? '✅ Yes' : '❌ No'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default VoiceTest;
