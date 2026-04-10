import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  Send,
  CheckCircle2,
  Clock,
  Star
} from 'lucide-react';
import VoiceRecorder from '@/components/VoiceRecorder';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<any>(null);
  const [videoBlobUrls, setVideoBlobUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [remarkMessage, setRemarkMessage] = useState('');
  const [voiceNote, setVoiceNote] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  const fetchComplaintDetails = async () => {
    try {
      const token = localStorage.getItem('officerToken');
      const response = await fetch(`http://localhost:5000/api/complaints/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch complaint details');
      }

      const data = await response.json();
      setComplaint(data);
      setNewStatus(data.status);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      setSubmitting(true);
      setError('');
      const token = localStorage.getItem('officerToken');
      
      const response = await fetch(`http://localhost:5000/api/complaints/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setSuccess('Status updated successfully');
      fetchComplaintDetails();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddRemark = async () => {
    if (!remarkMessage.trim() && !voiceNote) {
      setError('Please provide a message or voice note');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const token = localStorage.getItem('officerToken');
      
      const response = await fetch(`http://localhost:5000/api/complaints/${id}/remarks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: remarkMessage,
          voiceNote: voiceNote ? {
            data: voiceNote.audioData,
            mimeType: voiceNote.mimeType,
          } : null,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add remark');
      }

      setSuccess('Response added successfully');
      setRemarkMessage('');
      setVoiceNote(null);
      fetchComplaintDetails();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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

  useEffect(() => {
    const videos = complaint?.videos || [];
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
        console.error('Error creating complaint video blob URL:', error);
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
  }, [complaint?.videos]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading complaint details...</p>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Complaint not found</p>
          <Button onClick={() => navigate('/officer/dashboard')} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/officer/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Complaint Details</h1>
              <p className="text-sm text-gray-600">ID: {complaint._id}</p>
            </div>
            {getStatusBadge(complaint.status)}
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Complaint Information */}
            <Card>
              <CardHeader>
                <CardTitle>Complaint Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-600">Category</Label>
                  <p className="font-medium capitalize">{complaint.category}</p>
                </div>

                <div>
                  <Label className="text-gray-600">Description</Label>
                  <p className="text-sm">{complaint.description}</p>
                </div>

                {complaint.audioData && (
                  <div>
                    <Label className="text-gray-600 flex items-center gap-2">
                      <Mic className="h-4 w-4" />
                      Voice Description
                    </Label>
                    <audio controls className="w-full mt-2">
                      <source
                        src={`data:${complaint.audioMimeType};base64,${complaint.audioData}`}
                        type={complaint.audioMimeType}
                      />
                    </audio>
                  </div>
                )}

                {complaint.photos && complaint.photos.length > 0 && (
                  <div>
                    <Label className="text-gray-600 flex items-center gap-2 mb-2">
                      <FileImage className="h-4 w-4" />
                      Photos ({complaint.photos.length})
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {complaint.photos.map((photo: any, index: number) => (
                        <img
                          key={index}
                          src={`data:${photo.mimeType};base64,${photo.data}`}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-40 object-cover rounded border"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {complaint.videos && complaint.videos.length > 0 && (
                  <div>
                    <Label className="text-gray-600 mb-2 block">
                      Videos ({complaint.videos.length})
                    </Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {complaint.videos.map((video: any, index: number) => (
                        <video
                          key={index}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-56 rounded border bg-black"
                        >
                          <source
                            src={videoBlobUrls[index] || `data:${video.mimeType || 'video/webm'};base64,${video.data}`}
                            type={video.mimeType || 'video/webm'}
                          />
                        </video>
                      ))}
                    </div>
                  </div>
                )}

                {complaint.attachments && complaint.attachments.length > 0 && (
                  <div>
                    <Label className="text-gray-600">Attachments</Label>
                    <ul className="mt-2 space-y-1">
                      {complaint.attachments.map((file: any, index: number) => (
                        <li key={index} className="text-sm">
                          {file.filename}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Submitted On
                    </Label>
                    <p className="text-sm">{formatDate(complaint.createdAt)}</p>
                  </div>
                  {complaint.resolvedAt && (
                    <div>
                      <Label className="text-gray-600 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Resolved On
                      </Label>
                      <p className="text-sm">{formatDate(complaint.resolvedAt)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Officer Remarks */}
            <Card>
              <CardHeader>
                <CardTitle>Officer Responses</CardTitle>
                <CardDescription>Communication history with the citizen</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {complaint.officerRemarks && complaint.officerRemarks.length > 0 ? (
                  complaint.officerRemarks.map((remark: any, index: number) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">{remark.officerName}</p>
                        <p className="text-xs text-gray-500">{formatDate(remark.timestamp)}</p>
                      </div>
                      {remark.message && <p className="text-sm mb-2">{remark.message}</p>}
                      {remark.voiceNote && (
                        <audio controls className="w-full mt-2">
                          <source
                            src={`data:${remark.voiceNote.mimeType};base64,${remark.voiceNote.data}`}
                            type={remark.voiceNote.mimeType}
                          />
                        </audio>
                      )}
                      {remark.proofPhotos && remark.proofPhotos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {remark.proofPhotos.map((photo: any, idx: number) => (
                            <img
                              key={idx}
                              src={`data:${photo.mimeType};base64,${photo.data}`}
                              alt={`Proof ${idx + 1}`}
                              className="w-full h-20 object-cover rounded"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No responses yet</p>
                )}
              </CardContent>
            </Card>

            {/* Feedback (if resolved) */}
            {complaint.status === 'resolved' && complaint.feedback?.rating && (
              <Card>
                <CardHeader>
                  <CardTitle>Citizen Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${
                            star <= complaint.feedback.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-medium">{complaint.feedback.rating}/5</span>
                  </div>
                  {complaint.feedback.description && (
                    <p className="text-sm mb-2">{complaint.feedback.description}</p>
                  )}
                  {complaint.feedback.voiceNote && (
                    <audio controls className="w-full">
                      <source
                        src={`data:${complaint.feedback.voiceNote.mimeType};base64,${complaint.feedback.voiceNote.data}`}
                        type={complaint.feedback.voiceNote.mimeType}
                      />
                    </audio>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Submitted on {formatDate(complaint.feedback.submittedAt)}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Add Response Section */}
            {complaint.status !== 'resolved' && complaint.status !== 'rejected' && (
              <Card>
                <CardHeader>
                  <CardTitle>Add Response</CardTitle>
                  <CardDescription>Communicate with the citizen about this complaint</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="remark">Message</Label>
                    <Textarea
                      id="remark"
                      placeholder="Type your response here..."
                      value={remarkMessage}
                      onChange={(e) => setRemarkMessage(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label>Voice Note (Optional)</Label>
                    <VoiceRecorder
                      onRecordingComplete={(data) => setVoiceNote(data)}
                    />
                    {voiceNote && (
                      <p className="text-sm text-green-600 mt-2">✓ Voice note recorded</p>
                    )}
                  </div>

                  <Button
                    onClick={handleAddRemark}
                    disabled={submitting}
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {submitting ? 'Sending...' : 'Send Response'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Citizen Information */}
            <Card>
              <CardHeader>
                <CardTitle>Citizen Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 mt-1 text-gray-500" />
                  <div>
                    <Label className="text-gray-600">Name</Label>
                    <p className="font-medium">{complaint.name}</p>
                  </div>
                </div>

                {complaint.userId?.email && (
                  <div className="flex items-start gap-2">
                    <Mail className="h-4 w-4 mt-1 text-gray-500" />
                    <div>
                      <Label className="text-gray-600">Email</Label>
                      <p className="text-sm">{complaint.userId.email}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-1 text-gray-500" />
                  <div>
                    <Label className="text-gray-600">Address</Label>
                    <p className="text-sm">
                      {complaint.streetAddress}
                      {complaint.addressLine && `, ${complaint.addressLine}`}
                      <br />
                      {complaint.village}, {complaint.pincode}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Management */}
            <Card>
              <CardHeader>
                <CardTitle>Status Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="status">Update Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleStatusUpdate}
                  disabled={submitting || newStatus === complaint.status}
                  className="w-full"
                >
                  {submitting ? 'Updating...' : 'Update Status'}
                </Button>
              </CardContent>
            </Card>

            {/* Assignment Info */}
            {complaint.assignedOfficer && (
              <Card>
                <CardHeader>
                  <CardTitle>Assigned Officer</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">{complaint.assignedOfficer.name}</p>
                  <p className="text-sm text-gray-600">{complaint.assignedOfficer.department}</p>
                  <p className="text-sm text-gray-600">{complaint.assignedOfficer.email}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
