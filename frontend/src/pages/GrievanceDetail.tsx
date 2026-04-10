import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  Phone, 
  Mail,
  MessageSquare,
  FileImage,
  Mic,
  CheckCircle2,
  Clock,
  AlertCircle,
  Volume2,
  Play,
  Pause
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { API_BASE_URL } from '@/lib/config';

const GrievanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const [grievance, setGrievance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [playingVideoIndex, setPlayingVideoIndex] = useState<number | null>(null);
  const [videoBlobUrls, setVideoBlobUrls] = useState<string[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    fetchGrievanceDetails();
  }, [id]);

  const fetchGrievanceDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/grievances/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch grievance details');
      }

      const data = await response.json();
      console.log('=== API Response ===', data);
      console.log('Officer Remarks Array:', data.grievance?.officerRemarks);
      setGrievance(data.grievance);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const colors: any = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'resolved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
    };
    return (
      <Badge className={colors[status] || ''}>
        {status.replace('-', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'in-progress':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const playAudioNote = async (audioData: string, mimeType: string, remarkId: string) => {
    if (playingAudio === remarkId) {
      setPlayingAudio(null);
      return;
    }

    try {
      setPlayingAudio(remarkId);
      
      // Remove data URL prefix if present
      const base64Data = audioData.includes(',') ? audioData.split(',')[1] : audioData;
      
      // Convert base64 to blob
      const binary = atob(base64Data);
      const array = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([array], { type: mimeType });
      
      // Create audio element and play
      const audio = new Audio(URL.createObjectURL(blob));
      audio.onended = () => setPlayingAudio(null);
      await audio.play();
    } catch (err) {
      console.error('Error playing audio:', err);
      setPlayingAudio(null);
    }
  };

  const getMediaSource = (media: { data?: string; mimeType?: string }, fallbackMimeType: string) => {
    if (!media?.data) return '';
    if (media.data.startsWith('data:')) return media.data;
    return `data:${media.mimeType || fallbackMimeType};base64,${media.data}`;
  };

  const getImageSource = (photo: { data?: string; mimeType?: string }) => {
    return getMediaSource(photo, 'image/jpeg');
  };

  const getVideoSource = (video: { data?: string; mimeType?: string }) => {
    return getMediaSource(video, 'video/webm');
  };

  useEffect(() => {
    const videos = grievance?.videos || [];
    if (!videos.length) {
      setVideoBlobUrls([]);
      return;
    }

    const urls = videos.map((video: any) => {
      try {
        const raw = video?.data || '';
        if (!raw) return '';

        const base64Data = raw.includes(',') ? raw.split(',')[1] : raw;
        const binary = atob(base64Data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: video?.mimeType || 'video/webm' });
        return URL.createObjectURL(blob);
      } catch (error) {
        console.error('Error creating video blob URL:', error);
        return '';
      }
    });

    setVideoBlobUrls(urls);

    return () => {
      urls.forEach((url) => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [grievance?.videos]);

  const toggleVideoPlayback = async (index: number) => {
    const video = videoRefs.current[index];
    if (!video) return;

    try {
      if (video.paused) {
        await video.play();
        setPlayingVideoIndex(index);
      } else {
        video.pause();
        setPlayingVideoIndex(null);
      }
    } catch (err) {
      console.error('Error toggling video playback:', err);
      setPlayingVideoIndex(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">
              {language === 'en' ? 'Loading grievance details...' : 'ఫిర్యాదు వివరాలను లోడ్ చేస్తోంది...'}
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !grievance) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 container mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || 'Grievance not found'}</AlertDescription>
          </Alert>
          <Button onClick={() => navigate('/grievances')} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Back to Grievances' : 'ఫిర్యాదులకు తిరిగి వెళ్ళు'}
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => navigate('/grievances')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Back to My Grievances' : 'నా ఫిర్యాదులకు తిరిగి వెళ్ళు'}
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Grievance Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-2xl">
                      {language === 'en' ? 'Grievance Details' : 'ఫిర్యాదు వివరాలు'}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {language === 'en' ? 'Submitted on' : 'సమర్పించిన తేదీ'}: {formatDate(grievance.createdAt)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(grievance.status)}
                    {getStatusBadge(grievance.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">
                    {language === 'en' ? 'Category' : 'వర్గం'}
                  </h3>
                  <Badge variant="outline" className="capitalize">
                    {grievance.category}
                  </Badge>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold mb-2">
                    {language === 'en' ? 'Description' : 'వివరణ'}
                  </h3>
                  <p className="text-gray-700">
                    {language === 'en' ? grievance.description : grievance.descriptionInTelugu || grievance.description}
                  </p>
                </div>

                {grievance.audioData && (
                  <div>
                    <h3 className="font-semibold mb-2">
                      {language === 'en' ? 'Voice Recording' : 'వాయిస్ రికార్డింగ్'}
                    </h3>
                    <Button
                      variant="outline"
                      onClick={() => playAudioNote(grievance.audioData, grievance.audioMimeType, 'main')}
                    >
                      <Volume2 className="h-4 w-4 mr-2" />
                      {playingAudio === 'main' 
                        ? (language === 'en' ? 'Playing...' : 'ప్లే అవుతోంది...') 
                        : (language === 'en' ? 'Play Voice Recording' : 'వాయిస్ రికార్డింగ్ వినండి')}
                    </Button>
                  </div>
                )}

                {grievance.photos && grievance.photos.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">
                      {language === 'en' ? 'Photos' : 'ఫోటోలు'}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {grievance.photos.map((photo: any, index: number) => (
                        <img
                          key={index}
                          src={getImageSource(photo)}
                          alt={`Photo ${index + 1}`}
                          className="rounded-lg border w-full h-32 object-cover"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {grievance.videos && grievance.videos.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">
                      {language === 'en' ? 'Videos' : 'వీడియోలు'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {grievance.videos.map((video: any, index: number) => (
                        <div key={index} className="space-y-2">
                          <video
                            ref={(el) => {
                              videoRefs.current[index] = el;
                            }}
                            controls
                            playsInline
                            preload="metadata"
                            onPlay={() => setPlayingVideoIndex(index)}
                            onPause={() => setPlayingVideoIndex((prev) => (prev === index ? null : prev))}
                            onEnded={() => setPlayingVideoIndex((prev) => (prev === index ? null : prev))}
                            className="rounded-lg border w-full aspect-video bg-black"
                          >
                            <source
                              src={videoBlobUrls[index] || getVideoSource(video)}
                              type={video?.mimeType || 'video/webm'}
                            />
                          </video>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => toggleVideoPlayback(index)}
                            className="w-full"
                          >
                            {playingVideoIndex === index ? (
                              <>
                                <Pause className="h-4 w-4 mr-2" />
                                {language === 'en' ? 'Pause Video' : 'వీడియో పాజ్ చేయండి'}
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4 mr-2" />
                                {language === 'en' ? 'Play Video' : 'వీడియో ప్లే చేయండి'}
                              </>
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                <div>
                  <h3 className="font-semibold mb-2">
                    {language === 'en' ? 'Location' : 'స్థానం'}
                  </h3>
                  <div className="space-y-1 text-sm text-gray-700">
                    <p>{grievance.streetAddress}</p>
                    {grievance.addressLine && <p>{grievance.addressLine}</p>}
                    <p>{grievance.village}, {grievance.pincode}</p>
                  </div>
                </div>

                {grievance.assignedOfficerName && (
                  <div>
                    <h3 className="font-semibold mb-2">
                      {language === 'en' ? 'Assigned Officer' : 'కేటాయించిన అధికారి'}
                    </h3>
                    <p className="text-gray-700">{grievance.assignedOfficerName}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Officer Responses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  {language === 'en' ? 'Officer Responses' : 'అధికారి ప్రతిస్పందనలు'}
                </CardTitle>
                <CardDescription>
                  {grievance.officerRemarks && grievance.officerRemarks.length > 0
                    ? (language === 'en' 
                        ? `${grievance.officerRemarks.length} response(s) from officers` 
                        : `అధికారుల నుండి ${grievance.officerRemarks.length} ప్రతిస్పందన(లు)`)
                    : (language === 'en' ? 'No responses yet' : 'ఇంకా ప్రతిస్పందనలు లేవు')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {grievance.officerRemarks && grievance.officerRemarks.length > 0 ? (
                  <div className="space-y-4">
                    {(() => {
                      console.log('=== Officer Remarks Array ===', grievance.officerRemarks);
                      return null;
                    })()}
                    {grievance.officerRemarks.map((remark: any, index: number) => {
                      console.log(`Officer Remark #${index + 1}:`, remark);
                      console.log(`  - Has message: ${!!remark.message}`);
                      console.log(`  - Message content: "${remark.message}"`);
                      console.log(`  - Message check: ${remark.message && remark.message.trim() !== ''}`);
                      return (
                      <div
                        key={index}
                        className="p-4 rounded-lg border bg-blue-50 border-blue-200"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-blue-900">{remark.officerName || 'Officer'}</span>
                          </div>
                          <span className="text-xs text-gray-600">
                            {formatDate(remark.timestamp)}
                          </span>
                        </div>
                        
                        {remark.message && remark.message.trim() !== '' ? (
                          <div className="bg-white p-3 rounded border border-blue-100 mb-3">
                            <p className="text-sm font-medium text-gray-600 mb-1">
                              {language === 'en' ? 'Message:' : 'సందేశం:'}
                            </p>
                            <p className="text-gray-800 whitespace-pre-line">{remark.message}</p>
                          </div>
                        ) : (
                          <p className="text-gray-500 italic text-sm mb-3">
                            {language === 'en' ? 'No message provided' : 'సందేశం అందుబాటులో లేదు'}
                          </p>
                        )}

                        {remark.voiceNote && remark.voiceNote.data && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => playAudioNote(
                              remark.voiceNote.data, 
                              remark.voiceNote.mimeType, 
                              `remark-${index}`
                            )}
                            className="mb-2"
                          >
                            <Mic className="h-3 w-3 mr-2" />
                            {playingAudio === `remark-${index}`
                              ? (language === 'en' ? 'Playing...' : 'ప్లే అవుతోంది...')
                              : (language === 'en' ? 'Listen to Voice Note' : 'వాయిస్ నోట్ వినండి')}
                          </Button>
                        )}

                        {remark.proofPhotos && remark.proofPhotos.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium mb-2">
                              {language === 'en' ? 'Proof Photos:' : 'రుజువు ఫోటోలు:'}
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              {remark.proofPhotos.map((photo: any, photoIndex: number) => (
                                <img
                                  key={photoIndex}
                                  src={getImageSource(photo)}
                                  alt={`Proof ${photoIndex + 1}`}
                                  className="rounded border w-full h-20 object-cover"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>
                      {language === 'en' 
                        ? 'No officer responses yet. You will be notified when an officer responds to your grievance.' 
                        : 'ఇంకా అధికారి ప్రతిస్పందనలు లేవు. మీ ఫిర్యాదుకు అధికారి స్పందించినప్పుడు మీకు తెలియజేయబడుతుంది.'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Status Timeline' : 'స్థితి కాలక్రమం'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 rounded-full p-1 ${
                      grievance.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-300'
                    }`}>
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                    <div>
                      <p className="font-medium">
                        {language === 'en' ? 'Submitted' : 'సమర్పించబడింది'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDate(grievance.createdAt)}
                      </p>
                    </div>
                  </div>

                  {grievance.status === 'in-progress' || grievance.status === 'resolved' ? (
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 rounded-full p-1 ${
                        grievance.status === 'in-progress' || grievance.status === 'resolved' 
                          ? 'bg-blue-500' 
                          : 'bg-gray-300'
                      }`}>
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      </div>
                      <div>
                        <p className="font-medium">
                          {language === 'en' ? 'In Progress' : 'ప్రగతిలో ఉంది'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {grievance.assignedOfficerName || 'Officer assigned'}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {grievance.resolvedAt && (
                    <div className="flex items-start gap-3">
                      <div className="mt-1 rounded-full p-1 bg-green-500">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      </div>
                      <div>
                        <p className="font-medium">
                          {language === 'en' ? 'Resolved' : 'పరిష్కరించబడింది'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatDate(grievance.resolvedAt)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Quick Info' : 'త్వరిత సమాచారం'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-medium text-gray-600">
                    {language === 'en' ? 'Grievance ID' : 'ఫిర్యాదు ID'}
                  </p>
                  <p className="font-mono">{grievance.id ? grievance.id.slice(-8).toUpperCase() : 'N/A'}</p>
                </div>
                <Separator />
                <div>
                  <p className="font-medium text-gray-600">
                    {language === 'en' ? 'Priority' : 'ప్రాధాన్యత'}
                  </p>
                  <Badge variant={grievance.priority === 'high' ? 'destructive' : 'secondary'}>
                    {grievance.priority || 'Medium'}
                  </Badge>
                </div>
                {grievance.officerRemarks && grievance.officerRemarks.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="font-medium text-gray-600">
                        {language === 'en' ? 'Last Updated' : 'చివరిగా నవీకరించబడింది'}
                      </p>
                      <p>{formatDate(grievance.officerRemarks[grievance.officerRemarks.length - 1].timestamp)}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default GrievanceDetail;
