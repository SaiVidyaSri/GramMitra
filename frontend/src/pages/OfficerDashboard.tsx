import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { API_BASE_URL } from '@/lib/config';
import { 
  LogOut, 
  ClipboardList, 
  BarChart3, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  XCircle,
  FileText 
} from 'lucide-react';
import ComplaintList from '@/components/officer/ComplaintList';
import Analytics from '@/components/officer/Analytics';
import UserManagement from '@/components/officer/UserManagement';
import SchemeManagement from '@/components/officer/SchemeManagement';

const OfficerDashboard = () => {
  const navigate = useNavigate();
  const [officerData, setOfficerData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if officer is logged in
    const token = localStorage.getItem('officerToken');
    const data = localStorage.getItem('officerData');

    if (!token || !data) {
      navigate('/officer/login');
      return;
    }

    setOfficerData(JSON.parse(data));
    fetchStats(token);
  }, [navigate]);

  const fetchStats = async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/complaints/analytics/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('officerToken');
    localStorage.removeItem('officerData');
    navigate('/officer/login');
  };

  const getStatusCount = (status: string) => {
    if (!stats?.statusStats) return 0;
    const stat = stats.statusStats.find((s: any) => s._id === status);
    return stat?.count || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Officer Dashboard</h1>
              <p className="text-sm text-gray-600">
                Welcome, {officerData?.name} ({officerData?.role})
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{officerData?.department}</p>
                <p className="text-xs text-gray-500">ID: {officerData?.employeeId}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 py-6">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
              <ClipboardList className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalComplaints || 0}</div>
              <p className="text-xs text-gray-500">All registered complaints</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{getStatusCount('pending')}</div>
              <p className="text-xs text-gray-500">Awaiting action</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <AlertCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{getStatusCount('in-progress')}</div>
              <p className="text-xs text-gray-500">Being resolved</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{getStatusCount('resolved')}</div>
              <p className="text-xs text-gray-500">Successfully resolved</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="complaints" className="space-y-4">
          <TabsList>
            <TabsTrigger value="complaints" className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Complaints
            </TabsTrigger>
            <TabsTrigger value="schemes" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Schemes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            {(officerData?.role === 'admin' || officerData?.role === 'supervisor') && (
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                User Management
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="complaints">
            <ComplaintList officerRole={officerData?.role} />
          </TabsContent>

          <TabsContent value="schemes">
            <SchemeManagement />
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics stats={stats} />
          </TabsContent>

          {(officerData?.role === 'admin' || officerData?.role === 'supervisor') && (
            <TabsContent value="users">
              <UserManagement />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default OfficerDashboard;
