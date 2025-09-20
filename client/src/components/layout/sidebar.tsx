import { useLocation, Link } from 'wouter';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import {
  BarChart3,
  FileText,
  MessageSquare,
  Lightbulb,
  UserRound,
  Phone,
  AlertTriangle
} from 'lucide-react';

const navigationItems = [
  { path: '/', icon: BarChart3, labelKey: 'dashboard' },
  { path: '/reports', icon: FileText, labelKey: 'medicalReports' },
  { path: '/chat', icon: MessageSquare, labelKey: 'aiChatAssistant' },
  { path: '/suggestions', icon: Lightbulb, labelKey: 'healthSuggestions' },
  { path: '/doctor-bridge', icon: UserRound, labelKey: 'doctorBridge' },
] as const;

export default function Sidebar() {
  const [location] = useLocation();
  const { language } = useLanguage();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border p-6 h-full slide-in-left" data-testid="sidebar">
      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "nav-item flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group relative",
                  isActive
                    ? "active text-sidebar-primary-foreground bg-sidebar-accent border border-sidebar-primary/20 shadow-lg"
                    : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
                )}
                data-testid={`nav-${item.labelKey}`}
              >
                <Icon className={cn(
                  "h-5 w-5 transition-colors duration-200",
                  isActive ? "text-sidebar-primary" : "text-sidebar-foreground group-hover:text-sidebar-primary"
                )} />
                <span className={cn(
                  "transition-all duration-200",
                  isActive ? 'font-semibold' : 'font-medium'
                )}>
                  {t(item.labelKey, language)}
                </span>
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-sidebar-primary rounded-r-full" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>
      
      {/* Emergency Contacts Section */}
      <div className="mt-8 p-4 bg-destructive/10 border border-destructive/30 rounded-xl backdrop-blur-sm card-hover" data-testid="emergency-contacts">
        <h3 className="font-semibold text-destructive mb-3 flex items-center">
          <AlertTriangle className="mr-2 h-4 w-4" />
          {t('emergencyContacts', language)}
        </h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center p-2 rounded-lg bg-destructive/5 hover:bg-destructive/10 transition-colors">
            <span className="text-sidebar-foreground font-medium">{t('emergency', language)}:</span>
            <a 
              href="tel:911" 
              className="text-destructive font-bold flex items-center hover:underline button-smooth px-2 py-1 rounded"
              data-testid="emergency-phone"
            >
              <Phone className="mr-1 h-3 w-3" />
              911
            </a>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-sidebar-primary/5 hover:bg-sidebar-primary/10 transition-colors">
            <span className="text-sidebar-foreground font-medium">{t('doctor', language)}:</span>
            <a 
              href="tel:+917275247405" 
              className="text-sidebar-primary flex items-center hover:underline button-smooth px-2 py-1 rounded"
              data-testid="doctor-phone"
            >
              <Phone className="mr-1 h-3 w-3" />
              7275247405
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
