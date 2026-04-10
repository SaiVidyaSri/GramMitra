import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { API_BASE_URL } from '@/lib/config';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search, 
  FileText, 
  Star, 
  Eye, 
  Building2, 
  Users, 
  Calendar,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Scheme {
  _id: string;
  title: string;
  titleInTelugu: string;
  description: string;
  descriptionInTelugu: string;
  category: string;
  eligibilityCriteria: string;
  eligibilityCriteriaInTelugu: string;
  benefits: string;
  benefitsInTelugu: string;
  howToApply: string;
  howToApplyInTelugu: string;
  documentsRequired: string[];
  targetAudience: string[];
  governmentLevel: string;
  department: string;
  applicationDeadline?: string;
  contactDetails: {
    phone: string;
    email: string;
    address: string;
  };
  status: string;
  featured: boolean;
  views: number;
  addedByName: string;
  createdAt: string;
}

const SchemesList = () => {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterGovernmentLevel, setFilterGovernmentLevel] = useState('all');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [language, setLanguage] = useState<'english' | 'telugu'>('english');

  useEffect(() => {
    fetchSchemes();
  }, [filterCategory, filterGovernmentLevel, searchTerm]);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('status', 'active');
      if (filterCategory !== 'all') params.append('category', filterCategory);
      if (filterGovernmentLevel !== 'all') params.append('governmentLevel', filterGovernmentLevel);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`${API_BASE_URL}/api/schemes?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch schemes');
      }

      const data = await response.json();
      setSchemes(data.schemes || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setIsDialogOpen(true);
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      agriculture: 'bg-green-100 text-green-800',
      education: 'bg-blue-100 text-blue-800',
      health: 'bg-red-100 text-red-800',
      housing: 'bg-purple-100 text-purple-800',
      employment: 'bg-orange-100 text-orange-800',
      welfare: 'bg-pink-100 text-pink-800',
      infrastructure: 'bg-gray-100 text-gray-800',
      pension: 'bg-indigo-100 text-indigo-800',
      loan: 'bg-yellow-100 text-yellow-800',
      other: 'bg-slate-100 text-slate-800',
    };
    return colors[category] || colors.other;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getGovernmentLevelBadge = (level: string) => {
    const colors: { [key: string]: string } = {
      central: 'bg-blue-500 text-white',
      state: 'bg-green-500 text-white',
      local: 'bg-purple-500 text-white',
    };
    return colors[level] || 'bg-gray-500 text-white';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Government Schemes</h1>
          <p className="text-gray-600">
            Browse and apply for various government schemes and welfare programs
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Language Toggle */}
        <div className="mb-6 flex justify-end">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              type="button"
              onClick={() => setLanguage('english')}
              className={`px-4 py-2 text-sm font-medium border ${
                language === 'english'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              } rounded-l-lg`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('telugu')}
              className={`px-4 py-2 text-sm font-medium border-t border-b border-r ${
                language === 'telugu'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              } rounded-r-lg`}
            >
              తెలుగు
            </button>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={language === 'english' ? 'Search schemes...' : 'పథకాలను వెతకండి...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="housing">Housing</SelectItem>
                  <SelectItem value="employment">Employment</SelectItem>
                  <SelectItem value="welfare">Welfare</SelectItem>
                  <SelectItem value="infrastructure">Infrastructure</SelectItem>
                  <SelectItem value="pension">Pension</SelectItem>
                  <SelectItem value="loan">Loan</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterGovernmentLevel} onValueChange={setFilterGovernmentLevel}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Government Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="central">Central Government</SelectItem>
                  <SelectItem value="state">State Government</SelectItem>
                  <SelectItem value="local">Local Government</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Schemes Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading schemes...</p>
            </div>
          </div>
        ) : schemes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No schemes found matching your criteria</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schemes.map((scheme) => (
              <Card key={scheme._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg line-clamp-2 flex-1">
                      {language === 'english' ? scheme.title : scheme.titleInTelugu}
                      {scheme.featured && (
                        <Star className="inline-block ml-2 h-4 w-4 text-yellow-500 fill-yellow-500" />
                      )}
                    </CardTitle>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className={getCategoryColor(scheme.category)}>
                      {scheme.category.charAt(0).toUpperCase() + scheme.category.slice(1)}
                    </Badge>
                    <Badge className={getGovernmentLevelBadge(scheme.governmentLevel)}>
                      {scheme.governmentLevel.charAt(0).toUpperCase() + scheme.governmentLevel.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="line-clamp-3 mb-4">
                    {language === 'english' ? scheme.description : scheme.descriptionInTelugu}
                  </CardDescription>
                  
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      <span>{scheme.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{scheme.targetAudience.join(', ')}</span>
                    </div>
                    {scheme.applicationDeadline && (
                      <div className="flex items-center gap-2 text-orange-600">
                        <Calendar className="h-4 w-4" />
                        <span>Deadline: {formatDate(scheme.applicationDeadline)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      <span>{scheme.views} views</span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleViewDetails(scheme)} 
                    className="w-full"
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Scheme Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedScheme && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl flex items-center gap-2">
                  {language === 'english' ? selectedScheme.title : selectedScheme.titleInTelugu}
                  {selectedScheme.featured && (
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  )}
                </DialogTitle>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge className={getCategoryColor(selectedScheme.category)}>
                    {selectedScheme.category.charAt(0).toUpperCase() + selectedScheme.category.slice(1)}
                  </Badge>
                  <Badge className={getGovernmentLevelBadge(selectedScheme.governmentLevel)}>
                    {selectedScheme.governmentLevel.charAt(0).toUpperCase() + selectedScheme.governmentLevel.slice(1)}
                  </Badge>
                  <Badge variant="outline">
                    <Eye className="h-3 w-3 mr-1" />
                    {selectedScheme.views} views
                  </Badge>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Description */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'Description' : 'వివరణ'}
                  </h3>
                  <p className="text-gray-700">
                    {language === 'english' ? selectedScheme.description : selectedScheme.descriptionInTelugu}
                  </p>
                </div>

                {/* Eligibility Criteria */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'Eligibility Criteria' : 'అర్హత ప్రమాణాలు'}
                  </h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {language === 'english' ? selectedScheme.eligibilityCriteria : selectedScheme.eligibilityCriteriaInTelugu}
                  </p>
                </div>

                {/* Benefits */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'Benefits' : 'ప్రయోజనాలు'}
                  </h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {language === 'english' ? selectedScheme.benefits : selectedScheme.benefitsInTelugu}
                  </p>
                </div>

                {/* How to Apply */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'How to Apply' : 'దరఖాస్తు ఎలా చేయాలి'}
                  </h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {language === 'english' ? selectedScheme.howToApply : selectedScheme.howToApplyInTelugu}
                  </p>
                </div>

                {/* Documents Required */}
                {selectedScheme.documentsRequired.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {language === 'english' ? 'Documents Required' : 'అవసరమైన పత్రాలు'}
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {selectedScheme.documentsRequired.map((doc, index) => (
                        <li key={index}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Target Audience */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'Target Audience' : 'లక్ష్య ప్రేక్షకులు'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedScheme.targetAudience.map((audience, index) => (
                      <Badge key={index} variant="secondary">
                        {audience}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Department */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {language === 'english' ? 'Department' : 'విభాగం'}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Building2 className="h-4 w-4" />
                    <span>{selectedScheme.department}</span>
                  </div>
                </div>

                {/* Application Deadline */}
                {selectedScheme.applicationDeadline && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {language === 'english' ? 'Application Deadline' : 'దరఖాస్తు గడువు'}
                    </h3>
                    <div className="flex items-center gap-2 text-orange-600 font-medium">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(selectedScheme.applicationDeadline)}</span>
                    </div>
                  </div>
                )}

                {/* Contact Details */}
                {(selectedScheme.contactDetails.phone || selectedScheme.contactDetails.email || selectedScheme.contactDetails.address) && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {language === 'english' ? 'Contact Details' : 'సంప్రదింపు వివరాలు'}
                    </h3>
                    <div className="space-y-2 text-gray-700">
                      {selectedScheme.contactDetails.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          <a href={`tel:${selectedScheme.contactDetails.phone}`} className="hover:text-blue-600">
                            {selectedScheme.contactDetails.phone}
                          </a>
                        </div>
                      )}
                      {selectedScheme.contactDetails.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <a href={`mailto:${selectedScheme.contactDetails.email}`} className="hover:text-blue-600">
                            {selectedScheme.contactDetails.email}
                          </a>
                        </div>
                      )}
                      {selectedScheme.contactDetails.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-1" />
                          <span>{selectedScheme.contactDetails.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Added By */}
                <div className="pt-4 border-t text-sm text-gray-500">
                  <p>Added by: {selectedScheme.addedByName}</p>
                  <p>Posted on: {formatDate(selectedScheme.createdAt)}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default SchemesList;
