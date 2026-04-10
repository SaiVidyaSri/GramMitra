import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, CheckCircle, Clock, Mic, Trash2, Volume2, Camera, MapPin } from "lucide-react";
import VoiceRecorder from "@/components/VoiceRecorder";
import MediaCapture from "@/components/MediaCapture";
import LocationDetector from "@/components/LocationDetector";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { API_ENDPOINTS } from "@/lib/config";

interface Grievance {
  id: string;
  name: string;
  village: string;
  category: string;
  description: string;
  status: string;
  hasAudio: boolean;
  createdAt: string;
}

interface MediaFile {
  type: 'photo' | 'video';
  data: string;
  mimeType: string;
  preview?: string;
  file?: File;
}

interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  accuracy?: number;
}

const Grievances = () => {
  const navigate = useNavigate();
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<MediaFile[]>([]);
  const [videos, setVideos] = useState<MediaFile[]>([]);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const { toast } = useToast();
  const { t, language } = useLanguage();

  const fetchGrievances = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_ENDPOINTS.grievances, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setGrievances(data.grievances);
      } else {
        throw new Error('Failed to fetch grievances');
      }
    } catch (error) {
      console.error('Error fetching grievances:', error);
      toast({
        title: t('error'),
        description: t('failedToLoadGrievances'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch user's grievances on component mount
  useEffect(() => {
    fetchGrievances();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRecordingComplete = (blob: Blob) => {
    setAudioBlob(blob);
    toast({
      title: t('recordingSaved'),
      description: t('audioHasBeenRecorded'),
    });
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove the data URL prefix (e.g., "data:audio/webm;base64,")
        const base64Data = base64String.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleMediaChange = (newPhotos: MediaFile[], newVideos: MediaFile[]) => {
    setPhotos(newPhotos);
    setVideos(newVideos);
  };

  const handleLocationChange = (newLocation: LocationData | null) => {
    setLocation(newLocation);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !village || !streetAddress || !pincode || !category || !description) {
      toast({
        title: t('validationError'),
        description: t('fillAllFields'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      
      let audioData = null;
      let audioMimeType = null;
      
      if (audioBlob) {
        audioData = await blobToBase64(audioBlob);
        audioMimeType = audioBlob.type;
      }

      // Prepare photos data
      const photosData = photos.map(photo => ({
        data: photo.data,
        mimeType: photo.mimeType,
      }));

      // Prepare videos data
      const videosData = videos.map(video => ({
        data: video.data,
        mimeType: video.mimeType,
      }));

      const response = await fetch(API_ENDPOINTS.grievances, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          village,
          streetAddress,
          addressLine,
          pincode,
          category,
          description,
          audioData,
          audioMimeType,
          photos: photosData,
          videos: videosData,
          location: location || undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: t('success'),
          description: audioBlob ? t('voiceGrievanceSubmitted') : t('grievanceSubmitted'),
        });

        // Reset form
        setName("");
        setVillage("");
        setStreetAddress("");
        setAddressLine("");
        setPincode("");
        setCategory("");
        setDescription("");
        setAudioBlob(null);
        setPhotos([]);
        setVideos([]);
        setLocation(null);

        // Refresh grievances list
        fetchGrievances();
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit grievance');
      }
    } catch (error) {
      const err = error as Error;
      console.error('Error submitting grievance:', error);
      toast({
        title: t('error'),
        description: err.message || t('failedToSubmitGrievance'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-primary" />;
      case "in-progress":
        return <Clock className="h-4 w-4 text-secondary" />;
      default:
        return <AlertCircle className="h-4 w-4 text-accent" />;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const playAudio = async (grievanceId: string) => {
    try {
      // Stop currently playing audio if any
      if (playingAudioId === grievanceId) {
        setPlayingAudioId(null);
        return;
      }

      setIsLoadingAudio(true);
      const token = localStorage.getItem('token');
      
      // Fetch the complete grievance with audio data
      const response = await fetch(`${API_ENDPOINTS.grievances}/${grievanceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch audio');
      }

      const data = await response.json();
      const { audioData, audioMimeType } = data.grievance;

      if (!audioData || !audioMimeType) {
        toast({
          title: language === 'en' ? "No Audio" : "ఆడియో లేదు",
          description: language === 'en' 
            ? "This grievance doesn't have an audio recording" 
            : "ఈ ఫిర్యాదుకు ఆడియో రికార్డింగ్ లేదు",
          variant: "destructive",
        });
        return;
      }

      // Convert base64 to blob
      const binaryString = atob(audioData);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: audioMimeType });
      
      // Create audio URL and play
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      
      audio.onplay = () => {
        setPlayingAudioId(grievanceId);
      };
      
      audio.onended = () => {
        setPlayingAudioId(null);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setPlayingAudioId(null);
        URL.revokeObjectURL(audioUrl);
        toast({
          title: language === 'en' ? "Error" : "లోపం",
          description: language === 'en' 
            ? "Failed to play audio" 
            : "ఆడియో ప్లే చేయడం విఫలమైంది",
          variant: "destructive",
        });
      };

      await audio.play();

    } catch (error) {
      console.error('Error playing audio:', error);
      toast({
        title: language === 'en' ? "Error" : "లోపం",
        description: language === 'en' 
          ? "Failed to load audio" 
          : "ఆడియోను లోడ్ చేయడం విఫలమైంది",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const pendingGrievances = grievances.filter(g => g.status === 'pending');
  const inProgressGrievances = grievances.filter(g => g.status === 'in-progress');
  const resolvedGrievances = grievances.filter(g => g.status === 'resolved');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('grievancePortalTitle')}</h1>
          <p className="text-muted-foreground">{t('grievancePortalSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Submit Grievance Form */}
          <Card>
            <CardHeader>
              <CardTitle>{t('submitNewGrievance')}</CardTitle>
              <CardDescription>{t('submitGrievanceDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="name">{t('fullName')}</Label>
                  <Input 
                    id="name" 
                    placeholder={t('enterYourName')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="village">{t('village')}</Label>
                  <Input 
                    id="village" 
                    placeholder={t('enterVillageName')}
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="streetAddress">{t('streetAddress')}</Label>
                  <Input 
                    id="streetAddress" 
                    placeholder={t('enterStreetAddress')}
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="addressLine">{t('addressLine')}</Label>
                  <Input 
                    id="addressLine" 
                    placeholder={t('enterAddressLine')}
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pincode">{t('pincode')}</Label>
                  <Input 
                    id="pincode" 
                    placeholder={t('enterPincode')}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">{t('category')}</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="infrastructure">{t('infrastructure')}</SelectItem>
                      <SelectItem value="water">{t('waterSupply')}</SelectItem>
                      <SelectItem value="electricity">{t('electricity')}</SelectItem>
                      <SelectItem value="sanitation">{t('sanitation')}</SelectItem>
                      <SelectItem value="other">{t('other')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">{t('description')}</Label>
                  <Textarea
                    id="description"
                    placeholder={t('describeGrievance')}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mic className="h-4 w-4" />
                    {t('voiceRecording')}
                  </Label>
                  <VoiceRecorder onRecordingComplete={handleRecordingComplete} />
                  {audioBlob && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Volume2 className="h-4 w-4" />
                      {t('audioRecorded')}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('recordInLocalLanguage')}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    {language === 'en' ? 'Photos & Videos' : 'ఫోటోలు & వీడియోలు'}
                  </Label>
                  <MediaCapture onMediaChange={handleMediaChange} />
                </div>

                <div className="space-y-2">
                  <LocationDetector onLocationChange={handleLocationChange} autoDetect={false} />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? t('submitting') : t('submitGrievance')}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Track Grievances */}
          <Card>
            <CardHeader>
              <CardTitle>{t('trackYourGrievances')}</CardTitle>
              <CardDescription>{t('trackGrievancesDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">{t('loading')}</p>
                </div>
              ) : grievances.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">{t('noGrievancesYet')}</p>
                </div>
              ) : (
                <Tabs defaultValue="pending" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="pending">
                      {t('pending')} ({pendingGrievances.length})
                    </TabsTrigger>
                    <TabsTrigger value="in-progress">
                      {t('inProgress')} ({inProgressGrievances.length})
                    </TabsTrigger>
                    <TabsTrigger value="resolved">
                      {t('resolved')} ({resolvedGrievances.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="pending" className="space-y-4 mt-4">
                    {pendingGrievances.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">{t('noPendingGrievances')}</p>
                    ) : (
                      pendingGrievances.map((grievance) => (
                        <div
                          key={grievance.id}
                          className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(grievance.status)}
                                <span className="text-xs font-medium text-muted-foreground">
                                  {grievance.category}
                                </span>
                                {grievance.hasAudio && (
                                  <Button
                                    size="sm"
                                    variant={playingAudioId === grievance.id ? "default" : "outline"}
                                    className="h-6 px-2"
                                    onClick={() => playAudio(grievance.id)}
                                    disabled={isLoadingAudio}
                                  >
                                    <Volume2 className="h-3 w-3 mr-1" />
                                    {playingAudioId === grievance.id 
                                      ? (language === 'en' ? 'Playing...' : 'ప్లే అవుతోంది...') 
                                      : (language === 'en' ? 'Listen' : 'వినండి')}
                                  </Button>
                                )}
                              </div>
                              <p className="text-sm font-medium text-foreground line-clamp-1">
                                {grievance.description}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {grievance.village}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(grievance.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusBadgeColor(grievance.status)}`}>
                              {grievance.status.replace("-", " ")}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/grievance/${grievance.id}`)}
                            >
                              {language === 'en' ? 'View Details' : 'వివరాలు చూడండి'}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="in-progress" className="space-y-4 mt-4">
                    {inProgressGrievances.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">
                        {language === 'en' ? 'No grievances in progress' : 'ప్రగతిలో ఉన్న ఫిర్యాదులు లేవు'}
                      </p>
                    ) : (
                      inProgressGrievances.map((grievance) => (
                        <div
                          key={grievance.id}
                          className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(grievance.status)}
                                <span className="text-xs font-medium text-muted-foreground">
                                  {grievance.category}
                                </span>
                                {grievance.hasAudio && (
                                  <Button
                                    size="sm"
                                    variant={playingAudioId === grievance.id ? "default" : "outline"}
                                    className="h-6 px-2"
                                    onClick={() => playAudio(grievance.id)}
                                    disabled={isLoadingAudio}
                                  >
                                    <Volume2 className="h-3 w-3 mr-1" />
                                    {playingAudioId === grievance.id 
                                      ? (language === 'en' ? 'Playing...' : 'ప్లే అవుతోంది...') 
                                      : (language === 'en' ? 'Listen' : 'వినండి')}
                                  </Button>
                                )}
                              </div>
                              <p className="text-sm font-medium text-foreground line-clamp-1">
                                {grievance.description}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {grievance.village}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(grievance.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusBadgeColor(grievance.status)}`}>
                              {grievance.status.replace("-", " ")}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/grievance/${grievance.id}`)}
                            >
                              {language === 'en' ? 'View Details' : 'వివరాలు చూడండి'}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="resolved" className="space-y-4 mt-4">
                    {resolvedGrievances.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">
                        {language === 'en' ? 'No resolved grievances' : 'పరిష్కరించబడిన ఫిర్యాదులు లేవు'}
                      </p>
                    ) : (
                      resolvedGrievances.map((grievance) => (
                        <div
                          key={grievance.id}
                          className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(grievance.status)}
                                <span className="text-xs font-medium text-muted-foreground">
                                  {grievance.category}
                                </span>
                                {grievance.hasAudio && (
                                  <Button
                                    size="sm"
                                    variant={playingAudioId === grievance.id ? "default" : "outline"}
                                    className="h-6 px-2"
                                    onClick={() => playAudio(grievance.id)}
                                    disabled={isLoadingAudio}
                                  >
                                    <Volume2 className="h-3 w-3 mr-1" />
                                    {playingAudioId === grievance.id 
                                      ? (language === 'en' ? 'Playing...' : 'ప్లే అవుతోంది...') 
                                      : (language === 'en' ? 'Listen' : 'వినండి')}
                                  </Button>
                                )}
                              </div>
                              <p className="text-sm font-medium text-foreground line-clamp-1">
                                {grievance.description}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {grievance.village}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(grievance.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusBadgeColor(grievance.status)}`}>
                              {grievance.status.replace("-", " ")}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/grievance/${grievance.id}`)}
                            >
                              {language === 'en' ? 'View Details' : 'వివరాలు చూడండి'}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Grievances;
