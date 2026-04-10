import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, X, Send, Mic, MicOff, Loader2, Volume2, VolumeX, Edit2, Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';
import { generateIntelligentResponse, matchTopics, matchPatterns, type ResponseContext } from '@/lib/aiKnowledge';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  language: 'en' | 'te';
}

// Detect if text is Telugu
const detectLanguage = (text: string): 'en' | 'te' => {
  // Telugu Unicode range: \u0C00-\u0C7F
  const teluguPattern = /[\u0C00-\u0C7F]/;
  return teluguPattern.test(text) ? 'te' : 'en';
};
export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const { language } = useLanguage();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        type: 'bot',
        content: language === 'en' 
          ? 'Hello! I am GramMitra AI Assistant. I can help with health, education, government schemes, agriculture, and more. You can type or use voice input. What would you like to know?'
          : 'నమస్కారం! నేను గ్రామ్‌మిత్ర AI సహాయకుడిని. నేను ఆరోగ్యం, విద్య, ప్రభుత్వ పథకాలు, వ్యవసాయం మరియు మరిన్నింటి గురించి సహాయం చేయగలను. మీరు టైప్ చేయవచ్చు లేదా వాయిస్ ఇన్‌పుట్ ఉపయోగించవచ్చు. మీకు ఏమి తెలుసుకోవాలి?',
        timestamp: new Date(),
        language: language,
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen]);

  // Load speech synthesis voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        window.speechSynthesis.getVoices();
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const handleSendMessage = async () => {
    const messageText = transcribedText || inputText;
    if (!messageText.trim() || isProcessing) return;

    // Detect language from user input
    const detectedLang = detectLanguage(messageText);
    
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date(),
      language: detectedLang,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setTranscribedText('');
    setIsEditingTranscript(false);
    setIsProcessing(true);

    try {
      // Generate AI response using intelligent knowledge base
      const topics = matchTopics(messageText);
      const patterns = matchPatterns(messageText);
      
      const context: ResponseContext = {
        question: messageText,
        topics,
        patterns,
        language: detectedLang,
      };
      
      const aiResponse = generateIntelligentResponse(context);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: aiResponse,
        timestamp: new Date(),
        language: detectedLang, // Respond in same language
      };
      
      setMessages(prev => [...prev, botMessage]);
      
      // Auto-play response
      setTimeout(() => {
        speakMessage(botMessage);
      }, 500);
    } catch (error) {
      console.error('Error generating response:', error);
      toast.error(detectedLang === 'en' ? 'Failed to generate response' : 'ప్రతిస్పందన రూపొందించడం విఫలమైంది');
    } finally {
      setIsProcessing(false);
    }
  };

  const startRecording = async () => {
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      
      if (!SpeechRecognition) {
        toast.error(language === 'en' 
          ? 'Speech recognition not supported in this browser' 
          : 'ఈ బ్రౌజర్‌లో స్పీచ్ రికగ్నిషన్ మద్దతు లేదు'
        );
        return;
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      
      // Set language based on current app language
      recognition.lang = language === 'en' ? 'en-IN' : 'te-IN';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalTranscript = '';

      recognition.onstart = () => {
        setIsRecording(true);
        setTranscribedText('');
        toast.success(language === 'en' 
          ? '🎤 Listening... Speak now!' 
          : '🎤 వింటున్నాను... ఇప్పుడు మాట్లాడండి!'
        );
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscribedText(finalTranscript + interimTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        toast.error(language === 'en' 
          ? 'Speech recognition error. Please try again.' 
          : 'స్పీచ్ రికగ్నిషన్ లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.'
        );
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (transcribedText.trim()) {
          setIsEditingTranscript(true);
          toast.success(language === 'en' 
            ? 'Recording complete! You can edit the text before sending.' 
            : 'రికార్డింగ్ పూర్తయింది! పంపే ముందు టెక్స్ట్ సవరించవచ్చు.'
          );
        }
      };

      recognition.start();

    } catch (error) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
      toast.error(language === 'en' 
        ? 'Could not access microphone' 
        : 'మైక్రోఫోన్ యాక్సెస్ చేయలేకపోయింది'
      );
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const speakMessage = (message: Message) => {
    try {
      // Stop any currently playing speech
      window.speechSynthesis.cancel();

      if (playingMessageId === message.id) {
        setPlayingMessageId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(message.content);
      utterance.lang = message.language === 'en' ? 'en-IN' : 'te-IN';
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Get appropriate voice
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => 
        message.language === 'en' 
          ? v.lang.startsWith('en')
          : (v.lang.includes('te') || v.lang.includes('TE'))
      );
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        setPlayingMessageId(message.id);
      };

      utterance.onend = () => {
        setPlayingMessageId(null);
      };

      utterance.onerror = () => {
        setPlayingMessageId(null);
        toast.error(message.language === 'en' 
          ? 'Text-to-speech error' 
          : 'టెక్స్ట్-టు-స్పీచ్ లోపం'
        );
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('TTS error:', error);
      setPlayingMessageId(null);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setPlayingMessageId(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 z-50 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 border-2 border-white"
          size="icon"
        >
          <Bot className="w-8 h-8 text-white animate-pulse" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-[450px] h-[700px] shadow-2xl z-50 flex flex-col border-2">
          <CardHeader className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-4 flex flex-row items-center justify-between space-y-0 rounded-t-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <Bot className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">
                  {language === 'en' ? 'GramMitra AI' : 'గ్రామ్‌మిత్ర AI'}
                </CardTitle>
                <p className="text-xs text-blue-100">
                  {language === 'en' ? 'Village Assistant' : 'గ్రామ సహాయకుడు'}
                </p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsOpen(false)} 
              className="text-white hover:bg-white/20 rounded-full"
            >
              <X className="w-5 h-5" />
            </Button>
          </CardHeader>

          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`flex items-start gap-3 ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {message.type === 'bot' && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <div 
                        className={`rounded-2xl px-4 py-3 max-w-[85%] whitespace-pre-wrap ${
                          message.type === 'user' 
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-tr-none ml-auto' 
                            : 'bg-gray-100 text-gray-800 rounded-tl-none'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{message.content}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs opacity-70">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {message.type === 'bot' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => playingMessageId === message.id ? stopSpeaking() : speakMessage(message)}
                              className={`h-6 px-2 ${message.type === 'user' ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:bg-gray-200'}`}
                            >
                              {playingMessageId === message.id ? (
                                <>
                                  <VolumeX className="w-3 h-3 mr-1" />
                                  <span className="text-xs">{message.language === 'en' ? 'Stop' : 'ఆపండి'}</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3 mr-1" />
                                  <span className="text-xs">{message.language === 'en' ? 'Listen' : 'వినండి'}</span>
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Recording/Transcription Indicator */}
                {(isRecording || (transcribedText && isEditingTranscript)) && (
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isRecording ? 'bg-gradient-to-br from-red-500 to-pink-600 animate-pulse' : 'bg-gradient-to-br from-green-500 to-emerald-600'}`}>
                      {isRecording ? <Mic className="w-5 h-5 text-white" /> : <Edit2 className="w-4 h-4 text-white" />}
                    </div>
                    <div className={`flex-1 rounded-2xl rounded-tl-none border-2 p-3 ${isRecording ? 'bg-gradient-to-r from-red-50 to-pink-50 border-red-300' : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'}`}>
                      {isRecording ? (
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse"></div>
                            <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                          </div>
                          <span className="text-sm font-medium text-red-700">
                            {language === 'en' ? 'Listening...' : 'వింటున్నాను...'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-green-700">
                          <Check className="w-4 h-4" />
                          <span className="text-xs font-medium">
                            {language === 'en' ? 'Edit your message:' : 'మీ సందేశాన్ని సవరించండి:'}
                          </span>
                        </div>
                      )}
                      {transcribedText && (
                        <p className="text-sm mt-2 text-gray-700">{transcribedText}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Processing Indicator */}
                {isProcessing && !isRecording && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                        <span className="text-sm text-gray-600">
                          {language === 'en' ? 'Thinking...' : 'ఆలోచిస్తోంది...'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-gray-50 space-y-3">
              {/* Transcript editing area */}
              {isEditingTranscript && transcribedText && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-600">
                      {language === 'en' ? 'Edit your voice message:' : 'మీ వాయిస్ సందేశాన్ని సవరించండి:'}
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setTranscribedText('');
                        setIsEditingTranscript(false);
                      }}
                      className="h-6 text-xs"
                    >
                      {language === 'en' ? 'Clear' : 'తొలగించు'}
                    </Button>
                  </div>
                  <Textarea
                    value={transcribedText}
                    onChange={(e) => setTranscribedText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={language === 'en' ? 'Edit your message...' : 'మీ సందేశాన్ని సవరించండి...'}
                    className="min-h-[80px] resize-none border-2 border-purple-300 focus:border-purple-500"
                  />
                </div>
              )}

              {/* Text input area */}
              {!isEditingTranscript && (
                <Textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={language === 'en' ? 'Type your message... (Telugu or English)' : 'మీ సందేశం టైప్ చేయండి... (తెలుగు లేదా ఇంగ్లీష్)'}
                  disabled={isProcessing || isRecording}
                  className="min-h-[60px] resize-none border-2 border-purple-200 focus:border-purple-500"
                />
              )}
              
              <div className="flex items-center gap-2">
                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing || isEditingTranscript}
                  size="icon"
                  variant={isRecording ? 'destructive' : 'outline'}
                  className={`rounded-full flex-shrink-0 ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'border-2 border-purple-500 hover:bg-purple-50'}`}
                >
                  {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-purple-600" />}
                </Button>

                <Button
                  onClick={handleSendMessage}
                  disabled={(!inputText.trim() && !transcribedText.trim()) || isProcessing || isRecording}
                  className="flex-1 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {language === 'en' ? 'Send' : 'పంపండి'}
                </Button>
              </div>
              
              <p className="text-xs text-center text-gray-500">
                {language === 'en' 
                  ? '🎤 Speak in Telugu or English - I\'ll respond in the same language!' 
                  : '🎤 తెలుగు లేదా ఇంగ్లీష్‌లో మాట్లాడండి - అదే భాషలో సమాధానం ఇస్తాను!'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
