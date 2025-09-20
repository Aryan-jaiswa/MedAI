import { useState } from 'react';
import { useVoice } from '@/hooks/use-voice';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { StopCircle } from 'lucide-react';

interface VoiceControlsProps {
  onVoiceInput?: (text: string) => void;
  className?: string;
}

export default function VoiceControls({ onVoiceInput, className }: VoiceControlsProps) {
  const [isVisible, setIsVisible] = useState(false);
  const { isListening, stopListening } = useVoice();
  const { language } = useLanguage();

  const handleStop = () => {
    stopListening();
    setIsVisible(false);
  };

  if (!isListening && !isVisible) return null;

  return (
    <div 
      className={`fixed bottom-24 right-24 bg-card border border-border rounded-full p-4 shadow-lg ${className}`}
      data-testid="voice-controls"
    >
      <div className="flex items-center space-x-3">
        <div className="w-3 h-3 bg-success rounded-full voice-wave" data-testid="voice-indicator" />
        <span className="text-sm text-muted-foreground">
          {t('listening', language)}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleStop}
          className="text-destructive hover:text-destructive/80"
          data-testid="stop-listening-button"
        >
          <StopCircle className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
