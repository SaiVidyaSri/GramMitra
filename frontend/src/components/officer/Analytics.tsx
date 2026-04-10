import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, PieChart, TrendingUp, Clock } from 'lucide-react';

interface AnalyticsProps {
  stats: any;
}

const Analytics = ({ stats }: AnalyticsProps) => {
  if (!stats) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">Loading analytics...</div>
        </CardContent>
      </Card>
    );
  }

  const avgResolutionDays = stats.avgResolutionTime
    ? Math.round(stats.avgResolutionTime / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Complaints</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentComplaints}</div>
            <p className="text-xs text-gray-500">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Resolution Time</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgResolutionDays} days</div>
            <p className="text-xs text-gray-500">For resolved complaints</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.feedbackStats?.avgRating?.toFixed(1) || 'N/A'} ⭐
            </div>
            <p className="text-xs text-gray-500">
              {stats.feedbackStats?.totalRatings || 0} ratings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Complaints by Status</CardTitle>
          <CardDescription>Distribution of complaints across different statuses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.statusStats?.map((stat: any) => {
              const percentage = ((stat.count / stats.totalComplaints) * 100).toFixed(1);
              const colors: any = {
                pending: 'bg-yellow-500',
                'in-progress': 'bg-blue-500',
                resolved: 'bg-green-500',
                rejected: 'bg-red-500',
              };

              return (
                <div key={stat._id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium capitalize">
                      {stat._id.replace('-', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">
                      {stat.count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${colors[stat._id] || 'bg-gray-500'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Category Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Complaints by Category</CardTitle>
          <CardDescription>Distribution of complaints across different categories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.categoryStats?.map((stat: any) => {
              const percentage = ((stat.count / stats.totalComplaints) * 100).toFixed(1);

              return (
                <div key={stat._id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium capitalize">{stat._id}</span>
                    <span className="text-sm text-gray-500">
                      {stat.count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-purple-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Top Villages */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 Villages by Complaints</CardTitle>
          <CardDescription>Villages with the most registered complaints</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.villageStats?.map((stat: any, index: number) => (
              <div key={stat._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-600">
                    {index + 1}
                  </div>
                  <span className="font-medium">{stat._id}</span>
                </div>
                <span className="text-sm text-gray-500">{stat.count} complaints</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
