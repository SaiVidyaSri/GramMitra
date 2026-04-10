import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { API_BASE_URL } from '@/lib/config';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit, Trash2, Eye, Star, Search } from 'lucide-react';

const SchemeManagement = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [formData, setFormData] = useState({
    title: '',
    titleInTelugu: '',
    description: '',
    descriptionInTelugu: '',
    category: '',
    eligibilityCriteria: '',
    eligibilityCriteriaInTelugu: '',
    benefits: '',
    benefitsInTelugu: '',
    howToApply: '',
    howToApplyInTelugu: '',
    documentsRequired: '',
    officialWebsite: '',
    contactDetails: {
      phone: '',
      email: '',
      address: '',
    },
    targetAudience: '',
    governmentLevel: 'state',
    department: '',
    applicationDeadline: '',
    status: 'active',
    featured: false,
  });

  useEffect(() => {
    fetchSchemes();
  }, [filterCategory, filterStatus]);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('officerToken');
      
      let url = `${API_BASE_URL}/api/schemes?`;
      if (filterCategory !== 'all') url += `category=${filterCategory}&`;
      if (filterStatus !== 'all') url += `status=${filterStatus}&`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch schemes');

      const data = await response.json();
      setSchemes(data.schemes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('officerToken');
      
      // Prepare data
      const submitData = {
        ...formData,
        documentsRequired: formData.documentsRequired.split(',').map(d => d.trim()).filter(Boolean),
        targetAudience: formData.targetAudience.split(',').map(t => t.trim()).filter(Boolean),
      };

      const url = editingScheme
        ? `${API_BASE_URL}/api/schemes/${editingScheme._id}`
        : `${API_BASE_URL}/api/schemes`;

      const method = editingScheme ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) throw new Error('Failed to save scheme');

      setSuccess(editingScheme ? 'Scheme updated successfully!' : 'Scheme added successfully!');
      setIsDialogOpen(false);
      resetForm();
      fetchSchemes();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (scheme) => {
    setEditingScheme(scheme);
    setFormData({
      title: scheme.title,
      titleInTelugu: scheme.titleInTelugu || '',
      description: scheme.description,
      descriptionInTelugu: scheme.descriptionInTelugu || '',
      category: scheme.category,
      eligibilityCriteria: scheme.eligibilityCriteria,
      eligibilityCriteriaInTelugu: scheme.eligibilityCriteriaInTelugu || '',
      benefits: scheme.benefits,
      benefitsInTelugu: scheme.benefitsInTelugu || '',
      howToApply: scheme.howToApply,
      howToApplyInTelugu: scheme.howToApplyInTelugu || '',
      documentsRequired: scheme.documentsRequired?.join(', ') || '',
      officialWebsite: scheme.officialWebsite || '',
      contactDetails: scheme.contactDetails || { phone: '', email: '', address: '' },
      targetAudience: scheme.targetAudience?.join(', ') || '',
      governmentLevel: scheme.governmentLevel,
      department: scheme.department || '',
      applicationDeadline: scheme.applicationDeadline ? scheme.applicationDeadline.split('T')[0] : '',
      status: scheme.status,
      featured: scheme.featured,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (schemeId) => {
    if (!confirm('Are you sure you want to delete this scheme?')) return;

    try {
      const token = localStorage.getItem('officerToken');
      const response = await fetch(`${API_BASE_URL}/api/schemes/${schemeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete scheme');

      setSuccess('Scheme deleted successfully!');
      fetchSchemes();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      titleInTelugu: '',
      description: '',
      descriptionInTelugu: '',
      category: '',
      eligibilityCriteria: '',
      eligibilityCriteriaInTelugu: '',
      benefits: '',
      benefitsInTelugu: '',
      howToApply: '',
      howToApplyInTelugu: '',
      documentsRequired: '',
      officialWebsite: '',
      contactDetails: { phone: '', email: '', address: '' },
      targetAudience: '',
      governmentLevel: 'state',
      department: '',
      applicationDeadline: '',
      status: 'active',
      featured: false,
    });
    setEditingScheme(null);
  };

  const filteredSchemes = schemes.filter(scheme =>
    scheme.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scheme.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Scheme Management</h2>
          <p className="text-gray-600">Add and manage government schemes (visible to all users)</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add New Scheme
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingScheme ? 'Edit Scheme' : 'Add New Scheme'}</DialogTitle>
              <DialogDescription>
                Fill in the scheme details. Users will be able to view this information.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* English Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title (English) *</Label>
                  <Input
                    id="title"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="titleInTelugu">Title (Telugu)</Label>
                  <Input
                    id="titleInTelugu"
                    value={formData.titleInTelugu}
                    onChange={(e) => setFormData({...formData, titleInTelugu: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({...formData, category: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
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
                </div>
                <div className="space-y-2">
                  <Label htmlFor="governmentLevel">Government Level</Label>
                  <Select
                    value={formData.governmentLevel}
                    onValueChange={(value) => setFormData({...formData, governmentLevel: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="central">Central</SelectItem>
                      <SelectItem value="state">State</SelectItem>
                      <SelectItem value="local">Local</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (English) *</Label>
                <Textarea
                  id="description"
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descriptionInTelugu">Description (Telugu)</Label>
                <Textarea
                  id="descriptionInTelugu"
                  rows={3}
                  value={formData.descriptionInTelugu}
                  onChange={(e) => setFormData({...formData, descriptionInTelugu: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eligibilityCriteria">Eligibility Criteria *</Label>
                  <Textarea
                    id="eligibilityCriteria"
                    required
                    rows={2}
                    value={formData.eligibilityCriteria}
                    onChange={(e) => setFormData({...formData, eligibilityCriteria: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eligibilityCriteriaInTelugu">Eligibility (Telugu)</Label>
                  <Textarea
                    id="eligibilityCriteriaInTelugu"
                    rows={2}
                    value={formData.eligibilityCriteriaInTelugu}
                    onChange={(e) => setFormData({...formData, eligibilityCriteriaInTelugu: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="benefits">Benefits *</Label>
                  <Textarea
                    id="benefits"
                    required
                    rows={2}
                    value={formData.benefits}
                    onChange={(e) => setFormData({...formData, benefits: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="benefitsInTelugu">Benefits (Telugu)</Label>
                  <Textarea
                    id="benefitsInTelugu"
                    rows={2}
                    value={formData.benefitsInTelugu}
                    onChange={(e) => setFormData({...formData, benefitsInTelugu: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="howToApply">How to Apply *</Label>
                  <Textarea
                    id="howToApply"
                    required
                    rows={2}
                    value={formData.howToApply}
                    onChange={(e) => setFormData({...formData, howToApply: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="howToApplyInTelugu">How to Apply (Telugu)</Label>
                  <Textarea
                    id="howToApplyInTelugu"
                    rows={2}
                    value={formData.howToApplyInTelugu}
                    onChange={(e) => setFormData({...formData, howToApplyInTelugu: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="documentsRequired">Documents Required (comma-separated)</Label>
                <Input
                  id="documentsRequired"
                  placeholder="Aadhaar Card, Ration Card, Income Certificate"
                  value={formData.documentsRequired}
                  onChange={(e) => setFormData({...formData, documentsRequired: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetAudience">Target Audience (comma-separated)</Label>
                  <Input
                    id="targetAudience"
                    placeholder="farmers, women, youth, elderly"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="officialWebsite">Official Website</Label>
                  <Input
                    id="officialWebsite"
                    type="url"
                    value={formData.officialWebsite}
                    onChange={(e) => setFormData({...formData, officialWebsite: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicationDeadline">Application Deadline</Label>
                  <Input
                    id="applicationDeadline"
                    type="date"
                    value={formData.applicationDeadline}
                    onChange={(e) => setFormData({...formData, applicationDeadline: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Contact Details</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Phone"
                    value={formData.contactDetails.phone}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactDetails: {...formData.contactDetails, phone: e.target.value}
                    })}
                  />
                  <Input
                    placeholder="Email"
                    type="email"
                    value={formData.contactDetails.email}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactDetails: {...formData.contactDetails, email: e.target.value}
                    })}
                  />
                  <Input
                    placeholder="Address"
                    value={formData.contactDetails.address}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactDetails: {...formData.contactDetails, address: e.target.value}
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({...formData, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2 pt-8">
                  <input
                    id="featured"
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({...formData, featured: e.target.checked})}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="featured">Mark as Featured</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingScheme ? 'Update Scheme' : 'Add Scheme'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search schemes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[180px]">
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
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Schemes List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading schemes...</p>
        </div>
      ) : filteredSchemes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">No schemes found. Add your first scheme to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSchemes.map((scheme) => (
            <Card key={scheme._id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {scheme.title}
                      {scheme.featured && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {scheme.category.charAt(0).toUpperCase() + scheme.category.slice(1)}
                    </CardDescription>
                  </div>
                  <Badge variant={scheme.status === 'active' ? 'default' : 'secondary'}>
                    {scheme.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">{scheme.description}</p>
                <div className="space-y-2 text-xs text-gray-500">
                  <p><strong>Department:</strong> {scheme.department || 'N/A'}</p>
                  <p><strong>Added by:</strong> {scheme.addedByName}</p>
                  <p className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {scheme.views} views
                  </p>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(scheme)}
                    className="flex-1"
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(scheme._id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchemeManagement;
