import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  Lightbulb,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Info,
  Heart,
  Activity,
  Shield,
  Pill,
  Utensils,
  Calendar
} from 'lucide-react';
import type { HealthSuggestion } from '@shared/schema';

export default function Suggestions() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: suggestions, isLoading } = useQuery<HealthSuggestion[]>({
    queryKey: ['/api/suggestions'],
  });

  const generateSuggestionsMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/suggestions/generate'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/suggestions'] });
      toast({
        title: "Suggestions Updated",
        description: "New health suggestions have been generated based on your latest data.",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: (suggestionId: string) =>
      apiRequest('PATCH', `/api/suggestions/${suggestionId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/suggestions'] });
    },
  });

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'medium': return <Info className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-destructive/10 text-destructive';
      case 'medium': return 'bg-warning/10 text-warning';
      default: return 'bg-success/10 text-success';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'exercise': return <Activity className="h-5 w-5" />;
      case 'nutrition': return <Utensils className="h-5 w-5" />;
      case 'medication': return <Pill className="h-5 w-5" />;
      case 'screening': return <Calendar className="h-5 w-5" />;
      case 'lifestyle': return <Heart className="h-5 w-5" />;
      default: return <Shield className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="p-6 space-y-6" data-testid="suggestions-page">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-warning" />
              {t('preventiveSuggestions', language)}
            </div>
            <Button
              onClick={() => generateSuggestionsMutation.mutate()}
              disabled={generateSuggestionsMutation.isPending}
              variant="outline"
              data-testid="generate-suggestions-button"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${generateSuggestionsMutation.isPending ? 'animate-spin' : ''}`} />
              Generate New Suggestions
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border border-border rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-16 w-full" />
                      <div className="flex space-x-2">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-24" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !suggestions || suggestions.length === 0 ? (
            <div className="text-center py-12" data-testid="no-suggestions">
              <Lightbulb className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground mb-2">No health suggestions available</p>
              <p className="text-sm text-muted-foreground mb-4">
                Upload some medical reports or chat with the AI to get personalized recommendations
              </p>
              <Button 
                onClick={() => generateSuggestionsMutation.mutate()}
                disabled={generateSuggestionsMutation.isPending}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate Suggestions
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className={`border rounded-lg p-4 transition-colors ${
                    suggestion.isRead === 'false' 
                      ? 'border-primary/30 bg-primary/5' 
                      : 'border-border'
                  }`}
                  data-testid={`suggestion-${suggestion.id}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      getPriorityColor(suggestion.priority).replace('text-', 'bg-').replace('/10', '/20')
                    }`}>
                      {getCategoryIcon(suggestion.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-foreground" data-testid={`suggestion-title-${suggestion.id}`}>
                          {suggestion.title}
                        </h4>
                        {suggestion.isRead === 'false' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsReadMutation.mutate(suggestion.id)}
                            data-testid={`mark-read-${suggestion.id}`}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        {suggestion.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Badge 
                            variant="outline" 
                            className={`${getPriorityColor(suggestion.priority)} border-0`}
                          >
                            {getPriorityIcon(suggestion.priority)}
                            <span className="ml-1 capitalize">
                              {t(`${suggestion.priority}Priority` as any, language)}
                            </span>
                          </Badge>
                          
                          <span className="text-xs text-muted-foreground">
                            {t('confidencePercent', language, { percent: suggestion.confidence.toString() })}
                          </span>
                        </div>
                        
                        <span className="text-xs text-muted-foreground">
                          {formatDate(suggestion.createdAt!.toString())}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {suggestions && suggestions.length > 0 && (
            <div className="mt-6 text-center">
              <Button variant="outline" className="w-full">
                {t('viewAllRecommendations', language)}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
