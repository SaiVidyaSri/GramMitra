import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MapPin, Loader2, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  accuracy?: number;
}

interface LocationDetectorProps {
  onLocationChange: (location: LocationData | null) => void;
  autoDetect?: boolean;
}

const LocationDetector = ({ onLocationChange, autoDetect = false }: LocationDetectorProps) => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  useEffect(() => {
    if (autoDetect) {
      detectLocation();
    }
  }, [autoDetect]);

  useEffect(() => {
    onLocationChange(location);
  }, [location, onLocationChange]);

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      const errorMsg = language === 'en' 
        ? 'Geolocation is not supported by your browser'
        : 'మీ బ్రౌజర్ జియోలొకేషన్‌కు మద్దతు ఇవ్వదు';
      setError(errorMsg);
      toast({
        title: language === 'en' ? 'Location Error' : 'స్థానం లోపం',
        description: errorMsg,
        variant: 'destructive',
      });
      return;
    }

    setIsDetecting(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        
        // Try to get address from reverse geocoding
        let address = undefined;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                'Accept-Language': language,
              }
            }
          );
          
          if (response.ok) {
            const data = await response.json();
            address = data.display_name;
          }
        } catch (e) {
          console.warn('Failed to fetch address from coordinates:', e);
          // Continue without address
        }

        const locationData: LocationData = {
          latitude,
          longitude,
          accuracy,
          address,
        };

        setLocation(locationData);
        setIsDetecting(false);

        toast({
          title: language === 'en' ? 'Location Detected' : 'స్థానం గుర్తించబడింది',
          description: language === 'en' 
            ? 'Your location has been captured successfully'
            : 'మీ స్థానం విజయవంతంగా క్యాప్చర్ చేయబడింది',
        });
      },
      (err) => {
        let errorMsg = '';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMsg = language === 'en' 
              ? 'Location access denied. Please enable location permissions.'
              : 'స్థానం యాక్సెస్ తిరస్కరించబడింది. దయచేసి స్థాన అనుమతులను ప్రారంభించండి.';
            break;
          case err.POSITION_UNAVAILABLE:
            errorMsg = language === 'en'
              ? 'Location information is unavailable.'
              : 'స్థానం సమాచారం అందుబాటులో లేదు.';
            break;
          case err.TIMEOUT:
            errorMsg = language === 'en'
              ? 'Location request timed out.'
              : 'స్థానం అభ్యర్థన సమయం ముగిసింది.';
            break;
          default:
            errorMsg = language === 'en'
              ? 'An unknown error occurred while detecting location.'
              : 'స్థానాన్ని గుర్తించేటప్పుడు తెలియని లోపం సంభవించింది.';
        }

        setError(errorMsg);
        setIsDetecting(false);

        toast({
          title: language === 'en' ? 'Location Error' : 'స్థానం లోపం',
          description: errorMsg,
          variant: 'destructive',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const clearLocation = () => {
    setLocation(null);
    setError(null);
    toast({
      title: language === 'en' ? 'Location Cleared' : 'స్థానం తొలగించబడింది',
      description: language === 'en' 
        ? 'Location data has been removed'
        : 'స్థాన డేటా తొలగించబడింది',
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {language === 'en' ? 'Location' : 'స్థానం'}
        </Label>
        {!location && !isDetecting && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={detectLocation}
            disabled={isDetecting}
          >
            {language === 'en' ? 'Detect Location' : 'స్థానాన్ని గుర్తించండి'}
          </Button>
        )}
      </div>

      {isDetecting && (
        <Card className="p-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              {language === 'en' 
                ? 'Detecting your location...'
                : 'మీ స్థానాన్ని గుర్తిస్తోంది...'}
            </span>
          </div>
        </Card>
      )}

      {location && (
        <Card className="p-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 text-sm font-medium text-green-600">
                  <Check className="h-4 w-4" />
                  {language === 'en' ? 'Location Captured' : 'స్థానం క్యాప్చర్ చేయబడింది'}
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>
                    <span className="font-medium">
                      {language === 'en' ? 'Coordinates:' : 'కోఆర్డినేట్స్:'}
                    </span>{' '}
                    {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </div>
                  {location.accuracy && (
                    <div>
                      <span className="font-medium">
                        {language === 'en' ? 'Accuracy:' : 'ఖచ్చితత్వం:'}
                      </span>{' '}
                      {location.accuracy.toFixed(0)}m
                    </div>
                  )}
                  {location.address && (
                    <div className="mt-2">
                      <span className="font-medium">
                        {language === 'en' ? 'Address:' : 'చిరునామా:'}
                      </span>
                      <p className="mt-1">{location.address}</p>
                    </div>
                  )}
                </div>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={clearLocation}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="pt-2">
              <a
                href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
              >
                <MapPin className="h-3 w-3" />
                {language === 'en' ? 'View on Map' : 'మ్యాప్‌లో చూడండి'}
              </a>
            </div>
          </div>
        </Card>
      )}

      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-start gap-2 text-sm text-red-600">
            <X className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        {language === 'en' 
          ? 'Your location helps authorities respond faster to your grievance.'
          : 'మీ స్థానం అధికారులు మీ ఫిర్యాదుకు వేగంగా స్పందించడానికి సహాయపడుతుంది.'}
      </p>
    </div>
  );
};

export default LocationDetector;
