import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { useVoice } from '@/hooks/use-voice';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import VoiceControls from '@/components/ui/voice-controls';
import { 
  MessageSquare, 
  Send, 
  Mic, 
  MicOff,
  Trash2,
  Bot,
  User
} from 'lucide-react';
import type { ChatMessage } from '@shared/schema';

export default function Chat() {
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const { startListening, stopListening, speak, isSupported } = useVoice();
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat/history'],
  });

  const chatMutation = useMutation({
    mutationFn: async (data: { message: string; language: string }) =>
      apiRequest('POST', '/api/chat', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chat/history'] });
      setMessage('');
    },
  });

  const handleSendMessage = async (messageText: string = message) => {
    if (!messageText.trim() || chatMutation.isPending) return;

    const response = await chatMutation.mutateAsync({
      message: messageText,
      language
    });

    // Speak the AI response if voice is enabled
    const result = await response.json();
    if (result.assistantMessage?.message) {
      speak(result.assistantMessage.message);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      startListening((result) => {
        setMessage(result.transcript);
        setIsListening(false);
        // Optionally auto-send voice messages
        if (result.confidence > 0.7) {
          handleSendMessage(result.transcript);
        }
      });
      setIsListening(true);
    }
  };

  const clearChat = () => {
    // In a real app, you'd call an API to clear chat history
    queryClient.setQueryData(['/api/chat/history'], []);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const renderMessage = (msg: ChatMessage, index: number) => {
    const isUser = msg.type === 'user';
    // Fix: Both user messages and AI responses are stored in the 'message' field
    const content = msg.message || msg.response || '';
    
    // Don't render if there's no content
    if (!content.trim()) {
      return null;
    }
    
    return (
      <div
        key={index}
        className={`chat-message-enter flex items-end space-x-3 ${
          isUser ? 'justify-end' : 'justify-start'
        }`}
        data-testid={`message-${index}`}
      >
        {!isUser && (
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center ring-2 ring-primary/20">
            <Bot className="text-primary text-lg" />
          </div>
        )}
        
        <div className={`max-w-xs lg:max-w-md xl:max-w-lg ${
          isUser 
            ? 'bg-primary text-primary-foreground shadow-lg' 
            : 'bg-secondary/80 border border-border/50 shadow-md text-foreground'
        } rounded-xl p-4 relative`}>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{content}</p>
          {/* Message tail */}
          <div className={`absolute bottom-0 ${
            isUser ? 'right-0 -mr-2' : 'left-0 -ml-2'
          } w-4 h-4 transform rotate-45 ${
            isUser ? 'bg-primary' : 'bg-secondary/80 border-l border-b border-border/50'
          }`} />
        </div>
        
        {isUser && (
          <div className="w-10 h-10 bg-secondary/80 rounded-xl flex items-center justify-center">
            <User className="text-foreground text-lg" />
          </div>
        )}
      </div>
    );
  };  return (
    <div className="p-6 h-full bg-background" data-testid="chat-page">
      <Card className="h-[calc(100vh-12rem)] flex flex-col overflow-hidden bg-card border-border">
        <CardHeader className="border-b border-border bg-card/80 backdrop-blur-sm">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{t('aiHealthAssistant', language)}</h2>
                <p className="text-sm text-muted-foreground font-normal">Your intelligent medical companion</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isSupported && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleVoiceInput}
                  className={cn(
                    "button-smooth",
                    isListening ? 'voice-recording bg-primary/10 text-primary border-primary/20' : ''
                  )}
                  data-testid="voice-input-button"
                  title={t('voiceInput', language)}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={clearChat}
                data-testid="clear-chat-button"
                title={t('clearChat', language)}
                className="button-smooth hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex flex-col h-full p-0 overflow-hidden">
          {/* Messages Container */}
          <div 
            className="flex-1 overflow-y-auto bg-gradient-to-b from-secondary/40 to-secondary/60 p-6 space-y-6"
            data-testid="messages-container"
          >
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <Skeleton className="w-10 h-10 rounded-xl bg-muted/50" />
                    <Skeleton className="h-20 w-80 rounded-xl bg-muted/50" />
                  </div>
                ))}
              </div>
            ) : !messages || messages.length === 0 ? (
              <div className="text-center py-16 fade-in">
                <div className="w-20 h-20 bg-primary/10 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                  <Bot className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">
                  Hello! I'm your AI health assistant.
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                  How can I help you today? You can ask me about your medical reports, 
                  symptoms, or general health questions.
                </p>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => {
                  const rendered = renderMessage(msg, index);
                  return rendered;
                }).filter(Boolean)}
                {chatMutation.isPending && (
                  <div className="flex items-start space-x-3 fade-in">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center ring-2 ring-primary/20">
                      <Bot className="text-primary text-lg" />
                    </div>
                    <div className="bg-card border border-border rounded-xl p-4 shadow-md">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
          
          {/* Input Container */}
          <div className="border-t border-border p-4 bg-card/80 backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('askAboutHealth', language)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={chatMutation.isPending}
                data-testid="message-input"
                className="flex-1 bg-secondary/50 border-border"
              />
              <Button
                onClick={() => handleSendMessage()}
                disabled={!message.trim() || chatMutation.isPending}
                data-testid="send-message-button"
                className="px-4"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <VoiceControls 
        onVoiceInput={handleSendMessage} 
        className={isListening ? '' : 'hidden'} 
      />
    </div>
  );
}
