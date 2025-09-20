import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  UserRound,
  Video,
  Calendar,
  Brain,
  Share,
  MessageCircle,
  Clock,
  CheckCircle,
  FileText,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import type { DoctorCommunication } from '@shared/schema';

export default function DoctorBridge() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: communications, isLoading: communicationsLoading } = useQuery<DoctorCommunication[]>({
    queryKey: ['/api/doctor-communications'],
  });

  const { data: chatHistory } = useQuery<any[]>({
    queryKey: ['/api/chat/history'],
  });

  const generateSummaryMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/doctor-communications/summary'),
    onSuccess: (response) => {
      toast({
        title: "Summary Generated",
        description: "AI conversation summary has been prepared for your doctor.",
      });
    },
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'scheduled': return <Clock className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success';
      case 'scheduled': return 'bg-warning/10 text-warning';
      default: return 'bg-muted/10 text-muted-foreground';
    }
  };

  const handleScheduleConsultation = () => {
    toast({
      title: "Consultation Scheduling",
      description: "This feature would integrate with your doctor's scheduling system.",
    });
  };

  const aiInsights = [
    {
      type: 'concern',
      icon: <AlertCircle className="h-4 w-4 text-primary" />,
      text: "Patient frequently asks about vitamin D deficiency and supplementation options."
    },
    {
      type: 'health',
      icon: <TrendingUp className="h-4 w-4 text-warning" />,
      text: "Concerns raised about energy levels and potential connection to sleep quality."
    },
    {
      type: 'positive',
      icon: <CheckCircle className="h-4 w-4 text-success" />,
      text: "Positive engagement with preventive health recommendations."
    }
  ];

  return (
    <div className="p-6 space-y-6" data-testid="doctor-bridge-page">
      {/* Header Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-primary" />
              {t('doctorCommunicationBridge', language)}
            </div>
            <Button 
              onClick={handleScheduleConsultation}
              className="flex items-center gap-2"
              data-testid="schedule-consultation-button"
            >
              <Video className="h-4 w-4" />
              {t('scheduleConsultation', language)}
            </Button>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Doctor Communications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              {t('recentCommunications', language)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {communicationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                    <Skeleton className="h-16 w-full mb-2" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !communications || communications.length === 0 ? (
              <div className="text-center py-8" data-testid="no-communications">
                <UserRound className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg text-muted-foreground mb-2">No recent communications</p>
                <p className="text-sm text-muted-foreground">
                  Your doctor communications will appear here once you start having consultations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {communications.map((comm) => (
                  <div 
                    key={comm.id}
                    className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                    data-testid={`communication-${comm.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-foreground" data-testid={`doctor-name-${comm.id}`}>
                        {comm.doctorName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(comm.createdAt!.toString())}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      {comm.summary}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Badge 
                        variant="outline" 
                        className={`${getStatusColor(comm.status)} border-0`}
                        data-testid={`communication-status-${comm.id}`}
                      >
                        {getStatusIcon(comm.status)}
                        <span className="ml-1 capitalize">{comm.status}</span>
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-primary hover:text-primary/80"
                        data-testid={`view-summary-${comm.id}`}
                      >
                        View Full Summary
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Conversation Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              {t('aiConversationSummary', language)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-secondary/30 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-3">
                <Brain className="text-primary mr-2 h-5 w-5" />
                <span className="font-medium text-foreground">
                  {t('latestAiAnalysis', language)}
                </span>
              </div>
              
              <div className="space-y-3">
                {aiInsights.map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3" data-testid={`ai-insight-${index}`}>
                    <div className="mt-0.5">{insight.icon}</div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {insight.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={() => generateSummaryMutation.mutate()}
              disabled={generateSummaryMutation.isPending}
              className="w-full flex items-center gap-2"
              data-testid="share-summary-button"
            >
              <Share className="h-4 w-4" />
              {generateSummaryMutation.isPending 
                ? t('processing', language)
                : t('shareSummaryWithDoctor', language)
              }
            </Button>

            <Separator className="my-4" />

            {/* Quick Stats */}
            <div className="space-y-3">
              <h4 className="font-medium text-foreground mb-3">Patient Interaction Summary</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-primary/5 rounded-lg">
                  <MessageCircle className="mx-auto h-6 w-6 text-primary mb-2" />
                  <p className="text-sm font-medium text-foreground">
                    {chatHistory?.length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">AI Interactions</p>
                </div>
                
                <div className="text-center p-3 bg-success/5 rounded-lg">
                  <FileText className="mx-auto h-6 w-6 text-success mb-2" />
                  <p className="text-sm font-medium text-foreground">24</p>
                  <p className="text-xs text-muted-foreground">Reports Analyzed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Features Section */}
      <Card>
        <CardHeader>
          <CardTitle>Communication Tools</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Video className="h-6 w-6 mb-2" />
              <span className="text-sm">Video Call</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <MessageCircle className="h-6 w-6 mb-2" />
              <span className="text-sm">Secure Messaging</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Calendar className="h-6 w-6 mb-2" />
              <span className="text-sm">Appointment Booking</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
