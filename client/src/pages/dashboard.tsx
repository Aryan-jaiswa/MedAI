import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import FileUpload from '@/components/ui/file-upload';
import {
  FileText,
  MessageSquare,
  Heart,
  Calendar,
  TrendingUp,
  Clock
} from 'lucide-react';

interface DashboardStats {
  reportsAnalyzed: number;
  conversations: number;
  healthScore: string;
  nextCheckup: string;
  unreadSuggestions: number;
}

export default function Dashboard() {
  const { language } = useLanguage();

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/stats'],
  });

  const { data: reports } = useQuery<any[]>({
    queryKey: ['/api/reports'],
  });

  // Filter to only show completed reports
  const completedReports = reports?.filter(report => report.status === 'completed') || [];

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const uploadDate = new Date(date);
    const diffInDays = Math.floor((now.getTime() - uploadDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'today';
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const statsCards = [
    {
      key: 'reportsAnalyzed',
      icon: FileText,
      value: stats?.reportsAnalyzed || 0,
      bgColor: 'bg-primary/10',
      iconColor: 'text-primary',
      testId: 'stat-reports'
    },
    {
      key: 'aiConversations',
      icon: MessageSquare,
      value: stats?.conversations || 0,
      bgColor: 'bg-success/10',
      iconColor: 'text-success',
      testId: 'stat-conversations'
    },
    {
      key: 'healthScore',
      icon: Heart,
      value: stats?.healthScore || '0%',
      bgColor: 'bg-success/10',
      iconColor: 'text-success',
      testId: 'stat-health-score'
    },
    {
      key: 'nextCheckup',
      icon: Calendar,
      value: stats?.nextCheckup || 'Not scheduled',
      bgColor: 'bg-warning/10',
      iconColor: 'text-warning',
      testId: 'stat-next-checkup'
    }
  ];

  return (
    <div className="p-6 space-y-8 min-h-full bg-background" data-testid="dashboard-page">
      {/* Welcome Section */}
      <div className="fade-in">
        <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, Aaradhya</h1>
        <p className="text-muted-foreground">Here's an overview of your medical practice today.</p>
      </div>

      {/* Dashboard Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 fade-in">
        {statsCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card 
              key={card.key} 
              data-testid={card.testId}
              className="group hover:shadow-xl transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                      {t(card.key as any, language)}
                    </p>
                    <p className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {isLoading ? (
                        <div className="h-8 w-16 bg-muted animate-pulse rounded"></div>
                      ) : (
                        card.value
                      )}
                    </p>
                  </div>
                  <div className={`w-14 h-14 ${card.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className={`${card.iconColor} text-2xl`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* File Upload Section */}
      <Card className="fade-in">
        <CardContent className="p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">Upload Medical Reports</h2>
            <p className="text-muted-foreground">Securely upload and analyze your medical documents with AI assistance.</p>
          </div>
          
          <FileUpload onUploadComplete={(fileId) => {
            console.log('File uploaded:', fileId);
            // Optionally refresh stats or navigate to reports
          }} />
          
          {/* Recent Reports */}
          {reports && reports.filter(report => report.status === 'completed').length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground">
                  {t('recentReports', language)}
                </h3>
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-4">
                {reports.filter(report => report.status === 'completed').slice(0, 3).map((report: any, index: number) => (
                  <div 
                    key={report.id}
                    className="flex items-center justify-between p-5 bg-secondary/50 rounded-xl hover:bg-secondary/80 transition-all duration-200 group"
                    data-testid={`report-${report.id}`}
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <FileText className="text-primary h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors" data-testid={`report-name-${report.id}`}>
                          {report.fileName}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`report-date-${report.id}`}>
                          Uploaded {getTimeAgo(report.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span 
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${
                          report.status === 'completed' 
                            ? 'bg-success/10 text-success border border-success/20' 
                            : report.status === 'failed'
                            ? 'bg-destructive/10 text-destructive border border-destructive/20'
                            : 'bg-warning/10 text-warning border border-warning/20'
                        }`}
                        data-testid={`report-status-${report.id}`}
                      >
                        {t(report.status, language)}
                      </span>
                      <TrendingUp className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
