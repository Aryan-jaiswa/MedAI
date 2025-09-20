import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import FileUpload from '@/components/ui/file-upload';
import { 
  FileText, 
  Eye, 
  Download, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  Clock,
  XCircle
} from 'lucide-react';
import type { MedicalReport } from '@shared/schema';

export default function Reports() {
  const { language } = useLanguage();

  const { data: reports, isLoading, refetch } = useQuery<MedicalReport[]>({
    queryKey: ['/api/reports'],
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'processing': return <Clock className="h-4 w-4" />;
      case 'failed': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success';
      case 'processing': return 'bg-warning/10 text-warning';
      case 'failed': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted/10 text-muted-foreground';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'en' ? 'en-US' : language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-6 space-y-6" data-testid="reports-page">
      {/* Upload Section */}
      <Card>
        <CardContent className="p-6">
          <FileUpload 
            onUploadComplete={() => refetch()}
            className="mb-0"
          />
        </CardContent>
      </Card>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            {t('medicalReports', language)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border border-border rounded-lg p-4">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="w-12 h-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : !reports || reports.filter(report => report.status === 'completed').length === 0 ? (
            <div className="text-center py-12" data-testid="no-reports">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground">No completed medical reports available</p>
              <p className="text-sm text-muted-foreground mt-1">
                Upload your medical reports to get AI analysis when processing is complete
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.filter(report => report.status === 'completed').map((report) => (
                <div 
                  key={report.id}
                  className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  data-testid={`report-card-${report.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <FileText className="text-primary h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-medium text-foreground" data-testid={`report-name-${report.id}`}>
                          {report.fileName}
                        </h3>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-sm text-muted-foreground flex items-center">
                            <Calendar className="mr-1 h-3 w-3" />
                            {formatDate(report.createdAt!.toString())}
                          </span>
                          <Badge 
                            variant="outline" 
                            className={`${getStatusColor(report.status!)} border-0`}
                            data-testid={`report-status-${report.id}`}
                          >
                            {getStatusIcon(report.status!)}
                            <span className="ml-1">{t(report.status! as any, language)}</span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {report.status === 'completed' && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`view-report-${report.id}`}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Analysis
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`download-report-${report.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {report.simplifiedContent && (
                    <div className="mt-4 p-4 bg-secondary/30 rounded-lg">
                      <h4 className="font-medium text-foreground mb-2">Simplified Summary:</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {report.simplifiedContent.length > 300 
                          ? `${report.simplifiedContent.substring(0, 300)}...`
                          : report.simplifiedContent
                        }
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
