import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { CloudUpload, Mic, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';

interface FileUploadProps {
  onUploadComplete?: (fileId: string) => void;
  className?: string;
}

export default function FileUpload({ onUploadComplete, className }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { language } = useLanguage();
  const { toast } = useToast();

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    try {

  const formData = new FormData();
  formData.append('report', file); // field name must match backend

      const response = await apiRequest('POST', '/api/reports/upload', formData);
      const result = await response.json();

      toast({
        title: "Upload Successful",
        description: `${file.name} has been uploaded and is being processed.`,
      });

      onUploadComplete?.(result.id);
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(uploadFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center">
          <CloudUpload className="mr-3 text-primary" />
          {t('uploadMedicalReport', language)}
        </h2>
        <Button variant="outline" className="flex items-center gap-2" data-testid="voice-upload-button">
          <Mic className="h-4 w-4" />
          {t('voiceUpload', language)}
        </Button>
      </div>

      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors upload-zone bg-secondary/30",
          isDragActive ? "border-primary bg-primary/10" : "border-border/60 hover:border-primary/50 hover:bg-secondary/40",
          isUploading && "pointer-events-none opacity-50"
        )}
        data-testid="file-upload-zone"
      >
        <input {...getInputProps()} data-testid="file-input" />
        
        <CloudUpload className="mx-auto text-4xl text-muted-foreground mb-4" />
        
        <p className="text-lg font-medium text-foreground mb-2">
          {isDragActive ? "Drop the files here" : t('dropFiles', language)}
        </p>
        
        <p className="text-sm text-muted-foreground mb-4">
          {t('supportedFiles', language)}
        </p>
        
        <Button 
          type="button" 
          variant="secondary"
          disabled={isUploading}
          data-testid="browse-files-button"
          className="bg-secondary/60 hover:bg-secondary/80"
        >
          {isUploading ? t('processing', language) : t('browseFiles', language)}
        </Button>
      </div>
    </div>
  );
}
