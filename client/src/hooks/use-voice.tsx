import { useState, useRef, useCallback } from 'react';
import { useLanguage } from './use-language';

interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export function useVoice() {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { language } = useLanguage();

  const initialize = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognition();
      
      const recognition = recognitionRef.current;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = getRecognitionLanguage(language);
    } else {
      setIsSupported(false);
    }
  }, [language]);

  const startListening = useCallback((onResult: (result: VoiceRecognitionResult) => void) => {
    if (!recognitionRef.current || isListening) return;

    const recognition = recognitionRef.current;
    recognition.lang = getRecognitionLanguage(language);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      onResult({ transcript, confidence });
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
    }
  }, [language, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getRecognitionLanguage(language);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    window.speechSynthesis.speak(utterance);
  }, [language]);

  // Initialize on mount
  useState(() => {
    initialize();
  });

  return {
    isListening,
    isSupported,
    startListening,
    stopListening,
    speak
  };
}

function getRecognitionLanguage(language: string): string {
  const languageMap: Record<string, string> = {
    'en': 'en-US',
    'es': 'es-ES', 
    'fr': 'fr-FR',
    'hi': 'hi-IN',
    'zh': 'zh-CN'
  };
  
  return languageMap[language] || 'en-US';
}
