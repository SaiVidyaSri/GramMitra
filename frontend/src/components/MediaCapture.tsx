import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Video, Upload, X, Play, StopCircle, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface MediaFile {
  type: 'photo' | 'video';
  data: string; // base64
  mimeType: string;
  preview?: string;
  file?: File;
}

interface MediaCaptureProps {
  onMediaChange: (photos: MediaFile[], videos: MediaFile[]) => void;
}

const MediaCapture = ({ onMediaChange }: MediaCaptureProps) => {
  const [photos, setPhotos] = useState<MediaFile[]>([]);
  const [videos, setVideos] = useState<MediaFile[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureMode, setCaptureMode] = useState<'photo' | 'video' | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { t, language } = useLanguage();

  useEffect(() => {
    // Notify parent component of media changes
    onMediaChange(photos, videos);
  }, [photos, videos, onMediaChange]);

  useEffect(() => {
    // Cleanup stream when component unmounts or capturing stops
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCapture = async (mode: 'photo' | 'video') => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: mode === 'video',
      });

      setStream(mediaStream);
      setCaptureMode(mode);
      setIsCapturing(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: language === 'en' ? 'Camera Error' : 'కెమెరా లోపం',
        description: language === 'en' 
          ? 'Unable to access camera. Please check permissions.' 
          : 'కెమెరాను యాక్సెస్ చేయడం సాధ్యం కాలేదు. దయచేసి అనుమతులను తనిఖీ చేయండి.',
        variant: 'destructive',
      });
    }
  };

  const stopCapture = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
    setCaptureMode(null);
    setIsRecording(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;

    const videoElement = videoRef.current;

    try {
      // Keep trying briefly until camera reports a usable frame.
      await videoElement.play().catch(() => undefined);
      for (let attempt = 0; attempt < 20; attempt++) {
        if (videoElement.readyState >= 2 && videoElement.videoWidth > 0 && videoElement.videoHeight > 0) {
          break;
        }
        await new Promise<void>((resolve) => window.setTimeout(resolve, 80));
      }

      // Wait one paint so the latest frame is available on canvas.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const canvas = document.createElement('canvas');
      canvas.width = videoElement.videoWidth || videoElement.clientWidth || 640;
      canvas.height = videoElement.videoHeight || videoElement.clientHeight || 480;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas context unavailable');
      }

      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const base64 = dataUrl.split(',')[1] || '';

      if (!base64) throw new Error('Failed to capture image data');

      const newPhoto: MediaFile = {
        type: 'photo',
        data: base64,
        mimeType: 'image/jpeg',
        preview: dataUrl,
      };

      setPhotos(prev => [...prev, newPhoto]);
      toast({
        title: language === 'en' ? 'Photo Captured' : 'ఫోటో తీసారు',
        description: language === 'en' ? 'Photo has been captured successfully' : 'ఫోటో విజయవంతంగా తీయబడింది',
      });

      stopCapture();
    } catch (error) {
      console.error('Error capturing photo:', error);
      toast({
        title: language === 'en' ? 'Capture Failed' : 'క్యాప్చర్ విఫలమైంది',
        description: language === 'en'
          ? 'Could not capture a valid camera frame. Please try again.'
          : 'సరైన కెమెరా ఫ్రేమ్‌ను క్యాప్చర్ చేయలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.',
        variant: 'destructive',
      });
    }
  };

  const startVideoRecording = () => {
    if (!stream) return;

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4',
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const recordedMimeType = mediaRecorder.mimeType || chunksRef.current[0]?.type || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: recordedMimeType });

      if (blob.size === 0) {
        toast({
          title: language === 'en' ? 'Recording Failed' : 'రికార్డింగ్ విఫలమైంది',
          description: language === 'en'
            ? 'Recorded video is empty. Please record for a few seconds and try again.'
            : 'రికార్డ్ చేసిన వీడియో ఖాళీగా ఉంది. కొన్ని సెకన్లు రికార్డ్ చేసి మళ్లీ ప్రయత్నించండి.',
          variant: 'destructive',
        });
        stopCapture();
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1] || '';
        if (!base64) {
          toast({
            title: language === 'en' ? 'Recording Failed' : 'రికార్డింగ్ విఫలమైంది',
            description: language === 'en'
              ? 'Unable to process recorded video. Please try again.'
              : 'రికార్డ్ చేసిన వీడియోను ప్రాసెస్ చేయలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.',
            variant: 'destructive',
          });
          stopCapture();
          return;
        }

        const newVideo: MediaFile = {
          type: 'video',
          data: base64,
          mimeType: recordedMimeType,
          preview: URL.createObjectURL(blob),
        };
        setVideos(prev => [...prev, newVideo]);
        toast({
          title: language === 'en' ? 'Video Recorded' : 'వీడియో రికార్డ్ చేయబడింది',
          description: language === 'en' ? 'Video has been recorded successfully' : 'వీడియో విజయవంతంగా రికార్డ్ చేయబడింది',
        });
      };
      reader.readAsDataURL(blob);
      stopCapture();
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(250);
    setIsRecording(true);

    toast({
      title: language === 'en' ? 'Recording Started' : 'రికార్డింగ్ ప్రారంభమైంది',
      description: language === 'en' ? 'Video recording in progress...' : 'వీడియో రికార్డింగ్ ప్రాసెస్‌లో ఉంది...',
    });
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.requestData();
      } catch (error) {
        console.warn('Unable to request recorder data before stop:', error);
      }
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast({
          title: language === 'en' ? 'File Too Large' : 'ఫైల్ చాలా పెద్దది',
          description: language === 'en' 
            ? `${file.name} exceeds 50MB limit` 
            : `${file.name} 50MB పరిమితిని మించిపోయింది`,
          variant: 'destructive',
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        const isVideo = file.type.startsWith('video/');
        const newMedia: MediaFile = {
          type: isVideo ? 'video' : 'photo',
          data: base64,
          mimeType: file.type,
          preview: URL.createObjectURL(file),
          file,
        };

        if (isVideo) {
          setVideos(prev => [...prev, newMedia]);
        } else {
          setPhotos(prev => [...prev, newMedia]);
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    event.target.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const updated = [...prev];
      if (updated[index].preview) {
        URL.revokeObjectURL(updated[index].preview!);
      }
      updated.splice(index, 1);
      return updated;
    });
  };

  const removeVideo = (index: number) => {
    setVideos(prev => {
      const updated = [...prev];
      if (updated[index].preview) {
        URL.revokeObjectURL(updated[index].preview!);
      }
      updated.splice(index, 1);
      return updated;
    });
  };

  const getMediaPreviewSource = (media: MediaFile, fallbackMimeType: string) => {
    if (media.preview) return media.preview;
    if (media.data?.startsWith('data:')) return media.data;
    return `data:${media.mimeType || fallbackMimeType};base64,${media.data}`;
  };

  return (
    <div className="space-y-4">
      {/* Capture Controls */}
      {!isCapturing && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => startCapture('photo')}
            className="flex items-center gap-2"
          >
            <Camera className="h-4 w-4" />
            {language === 'en' ? 'Take Photo' : 'ఫోటో తీయండి'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => startCapture('video')}
            className="flex items-center gap-2"
          >
            <Video className="h-4 w-4" />
            {language === 'en' ? 'Record Video' : 'వీడియో రికార్డ్ చేయండి'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            {language === 'en' ? 'Upload Files' : 'ఫైల్స్ అప్‌లోడ్ చేయండి'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {/* Camera/Video Preview */}
      {isCapturing && (
        <Card className="p-4">
          <div className="space-y-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-lg bg-black"
            />
            <div className="flex gap-2 justify-center">
              {captureMode === 'photo' && (
                <>
                  <Button
                    type="button"
                    onClick={capturePhoto}
                    className="flex items-center gap-2"
                  >
                    <Camera className="h-4 w-4" />
                    {language === 'en' ? 'Capture' : 'క్యాప్చర్'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={stopCapture}
                  >
                    {language === 'en' ? 'Cancel' : 'రద్దు'}
                  </Button>
                </>
              )}
              {captureMode === 'video' && !isRecording && (
                <>
                  <Button
                    type="button"
                    onClick={startVideoRecording}
                    className="flex items-center gap-2"
                  >
                    <Video className="h-4 w-4" />
                    {language === 'en' ? 'Start Recording' : 'రికార్డింగ్ ప్రారంభించండి'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={stopCapture}
                  >
                    {language === 'en' ? 'Cancel' : 'రద్దు'}
                  </Button>
                </>
              )}
              {captureMode === 'video' && isRecording && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={stopVideoRecording}
                  className="flex items-center gap-2"
                >
                  <StopCircle className="h-4 w-4" />
                  {language === 'en' ? 'Stop Recording' : 'రికార్డింగ్ ఆపండి'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Photos Preview */}
      {photos.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">
            {language === 'en' ? 'Photos' : 'ఫోటోలు'} ({photos.length})
          </Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <div key={index} className="relative group">
                <img
                  src={getMediaPreviewSource(photo, 'image/jpeg')}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removePhoto(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos Preview */}
      {videos.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">
            {language === 'en' ? 'Videos' : 'వీడియోలు'} ({videos.length})
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {videos.map((video, index) => (
              <div key={index} className="relative group">
                <video
                  src={getMediaPreviewSource(video, 'video/webm')}
                  controls
                  className="w-full h-48 object-cover rounded-lg bg-black"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeVideo(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Text */}
      <p className="text-xs text-muted-foreground">
        {language === 'en' 
          ? 'You can capture photos/videos or upload existing files. Maximum 50MB per file.'
          : 'మీరు ఫోటోలు/వీడియోలు తీయవచ్చు లేదా ఇప్పటికే ఉన్న ఫైల్‌లను అప్‌లోడ్ చేయవచ్చు. ఫైల్‌కు గరిష్టంగా 50MB.'}
      </p>
    </div>
  );
};

// Import Label
import { Label } from "@/components/ui/label";

export default MediaCapture;
