import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EmergencyButton() {
  const { toast } = useToast();

  const handleEmergencyCall = () => {
    // In a real app, this would initiate emergency protocols
    toast({
      title: "Emergency Services",
      description: "Emergency services have been contacted. Help is on the way.",
      variant: "destructive",
    });
    
    // Try to open phone dialer
    window.location.href = "tel:911";
  };

  return (
    <div className="floating-emergency">
      <Button
        onClick={handleEmergencyCall}
        className="bg-destructive text-destructive-foreground w-16 h-16 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 group ring-4 ring-destructive/20 hover:ring-destructive/40"
        data-testid="emergency-button"
        title="Emergency Call - 911"
      >
        <Phone className="text-xl group-hover:animate-pulse" />
      </Button>
    </div>
  );
}
