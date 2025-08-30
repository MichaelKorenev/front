import React, { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAudioStore } from '@/store/audio-store';
import { useSettingsStore } from '@/store/settings-store';
import { Upload, FileAudio, X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper function to get audio duration
const getAudioDuration = (file: File): Promise<number> => {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.onloadedmetadata = () => {
      resolve(audio.duration || 60); // Default to 60 seconds if unable to determine
    };
    audio.onerror = () => {
      resolve(60); // Default fallback
    };
    audio.src = URL.createObjectURL(file);
  });
};

export function FileUpload() {
  const { toast } = useToast();
  const { processAudioFile } = useAudioStore();
  const { processing } = useSettingsStore();
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{
    file: File;
    id: string;
    status: 'uploading' | 'processing' | 'completed' | 'error';
    progress: number;
    result?: any;
    error?: string;
  }>>([]);

  // Process and save file
  const processFile = async (file: File, fileId: string) => {
    // Update status to processing
    setUploadedFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, status: 'processing' as const, progress: 0 } : f
    ));

    try {
      // Simulate upload progress
      for (let progress = 0; progress <= 50; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setUploadedFiles(prev => prev.map(f => 
          f.id === fileId ? { ...f, progress } : f
        ));
      }

      // Get audio duration (approximate)
      const audioDuration = await getAudioDuration(file);
      
      // Process immediately with current mode
      const report = await processAudioFile(file, file.name, audioDuration);
      
      // Update progress to complete
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { ...f, progress: 100 } : f
      ));

      toast({
        title: "Файл обработан",
        description: `${file.name} автоматически обработан в режиме "${processing.defaultMode === 'deep' ? 'глубокой' : 'стандартной'}" обработки`
      });

      // Update file status with result
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { 
          ...f, 
          status: 'completed' as const, 
          progress: 100,
          result: report
        } : f
      ));

    } catch (error) {
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { 
          ...f, 
          status: 'error' as const, 
          error: 'Ошибка обработки файла' 
        } : f
      ));

      toast({
        title: "Ошибка обработки",
        description: `Не удалось обработать файл ${file.name}`,
        variant: "destructive"
      });
    }
  };

  // Handle file selection
  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach(file => {
      // Validate file type
      if (!file.type.startsWith('audio/')) {
        toast({
          title: "Неподдерживаемый тип файла",
          description: `${file.name} не является аудиофайлом`,
          variant: "destructive"
        });
        return;
      }

      // Validate file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        toast({
          title: "Файл слишком большой",
          description: `${file.name} превышает 100MB`,
          variant: "destructive"
        });
        return;
      }

      const fileId = `file-${Date.now()}-${Math.random()}`;
      const uploadFile = {
        file,
        id: fileId,
        status: 'uploading' as const,
        progress: 0
      };

      setUploadedFiles(prev => [...prev, uploadFile]);
      processFile(file, fileId);
    });
  }, [toast, processAudioFile]);

  // Drag and drop handlers
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  // Remove file
  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'uploading':
      case 'processing':
        return <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-primary" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return null;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Загрузка аудиофайлов
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
            dragOver 
              ? "border-primary bg-primary/5" 
              : "border-muted-foreground/25 hover:border-muted-foreground/50"
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex flex-col items-center gap-4">
            <FileAudio className="h-12 w-12 text-muted-foreground" />
            <div className="space-y-2">
              <p className="text-lg font-medium">
                Перетащите аудиофайлы сюда
              </p>
              <p className="text-sm text-muted-foreground">
                Система автоматически определит животное и извлечет информацию
              </p>
              <p className="text-xs text-muted-foreground">
                Поддерживаются форматы: WAV, MP3, M4A, WEBM • Максимальный размер: 100MB
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => document.getElementById('file-input')?.click()}
              >
                Выбрать файлы
              </Button>
              <Input
                id="file-input"
                type="file"
                multiple
                accept="audio/*"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
          </div>
        </div>

        {/* File List */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium">Файлы в обработке</h4>
            {uploadedFiles.map(file => (
              <div
                key={file.id}
                className="flex items-center gap-3 p-3 border rounded-lg"
              >
                <FileAudio className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">
                      {file.file.name}
                    </span>
                    {getStatusIcon(file.status)}
                    <Badge variant="outline" className="text-xs">
                      {file.status === 'uploading' && 'Загрузка'}
                      {file.status === 'processing' && 'Обработка'}
                      {file.status === 'completed' && 'Готово'}
                      {file.status === 'error' && 'Ошибка'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{(file.file.size / 1024 / 1024).toFixed(1)} MB</span>
                    {(file.status === 'uploading' || file.status === 'processing') && (
                      <>
                        <span>•</span>
                        <span>{file.progress}%</span>
                      </>
                    )}
                    {file.result && (
                      <>
                        <span>•</span>
                        <span>Животное: {file.result.entities.animal?.name || 'не определено'}</span>
                      </>
                    )}
                  </div>
                  {(file.status === 'uploading' || file.status === 'processing') && (
                    <Progress value={file.progress} className="h-1 mt-2" />
                  )}
                  {file.error && (
                    <p className="text-xs text-destructive mt-1">{file.error}</p>
                  )}
                  {file.result && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {file.result.transcript}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(file.id)}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}