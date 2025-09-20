import { useLanguage } from '@/hooks/use-language';
import { useVoice } from '@/hooks/use-voice';
import { supportedLanguages, t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, Mic, MicOff, MessageCircle } from 'lucide-react';

export default function Header() {
  const { language, changeLanguage } = useLanguage();
  const { isListening, isSupported, startListening, stopListening } = useVoice();

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((result) => {
        console.log('Voice input:', result.transcript);
        // Handle voice input - could trigger search or navigation
      });
    }
  };

  return (
    <nav className="bg-card/95 border-b border-border px-6 py-4 backdrop-blur-sm sticky top-0 z-50" data-testid="header-nav">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/15 rounded-xl border border-primary/20">
              <Heart className="text-primary text-xl" data-testid="logo-icon" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight" data-testid="app-title">MedAI</h1>
              <span className="text-xs text-muted-foreground font-medium" data-testid="app-subtitle">
                Smart Healthcare Assistant
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Language Selector */}
          <Select value={language} onValueChange={(value) => changeLanguage(value as any)} data-testid="language-selector">
            <SelectTrigger className="w-40 border-border/60 hover:border-border transition-colors bg-secondary/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {supportedLanguages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code} data-testid={`language-option-${lang.code}`}>
                  {lang.flag} {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Telegram Bot Link */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.open('TELEGRAM_BOT_LINK_PLACEHOLDER', '_blank')}
            className="button-smooth bg-secondary/60 hover:bg-secondary/80 border border-border/40 hover:border-border/60"
            data-testid="telegram-bot-button"
            title="Get detailed medical review via Telegram bot"
          >
            <img 
              src="/telegram-logo.svg" 
              alt="Telegram" 
              className="h-4 w-4"
            />
          </Button>
          
          {/* Voice Toggle */}
          {isSupported && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleVoiceToggle}
              className={cn(
                "button-smooth relative bg-secondary/60 hover:bg-secondary/80",
                isListening ? 'voice-recording bg-primary/15 text-primary border-primary/30' : ''
              )}
              data-testid="voice-toggle-button"
              title={t('voiceInput', language)}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          )}
          
          {/* Profile */}
          <div className="flex items-center space-x-3 p-2 rounded-xl hover:bg-secondary/50 transition-colors cursor-pointer" data-testid="user-profile">
            <Avatar className="w-8 h-8 ring-2 ring-primary/30">
              <AvatarFallback className="bg-primary/20 text-primary text-sm font-semibold border border-primary/20">
                AK
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:block">
              <span className="text-sm font-semibold text-foreground" data-testid="user-name">Aditya Kasuhik</span>
              <p className="text-xs text-muted-foreground">Engineer</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
