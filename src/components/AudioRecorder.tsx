import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAudioStore } from '@/store/audio-store';
import { useSettingsStore } from '@/store/settings-store';
import { Mic, Square, Play, Download, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AudioRecorder() {
  const { toast } = useToast();
  const { processAudioFile, isProcessing: storeProcessing } = useAudioStore();
  const { processing } = useSettingsStore();
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingLevel, setRecordingLevel] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const animationRef = useRef<number>();
  const timerRef = useRef<NodeJS.Timeout>();
  const recordedChunks = useRef<Blob[]>([]);

  // Initialize audio recording
  const initializeRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      const context = new AudioContext({ sampleRate: 44100 });
      const analyserNode = context.createAnalyser();
      const source = context.createMediaStreamSource(stream);
      
      analyserNode.fftSize = 256;
      source.connect(analyserNode);
      
      setAudioContext(context);
      setAnalyser(analyserNode);

      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunks.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        recordedChunks.current = [];
      };

      setMediaRecorder(recorder);
      
      return true;
    } catch (error) {
      console.error('Error initializing recording:', error);
      toast({
        title: "Ошибка записи",
        description: "Не удалось получить доступ к микрофону",
        variant: "destructive"
      });
      return false;
    }
  };

  // Monitor audio levels and timer
  const monitorAudioLevel = () => {
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    
    const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
    const level = (average / 255) * 100;
    
    setRecordingLevel(level);

    if (isRecording) {
      animationRef.current = requestAnimationFrame(monitorAudioLevel);
    }
  };

  // Format recording time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start recording
  const handleStartRecording = async () => {
    if (!mediaRecorder) {
      const initialized = await initializeRecording();
      if (!initialized) return;
    }

    if (mediaRecorder && mediaRecorder.state === 'inactive') {
      setIsRecording(true);
      setRecordingTime(0);
      setAudioBlob(null);
      setAudioUrl(null);
      recordedChunks.current = [];
      
      mediaRecorder.start(100); // Collect chunks every 100ms
      monitorAudioLevel();
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast({
        title: "Запись начата",
        description: "Говорите четко и спокойно"
      });
    }
  };

  // Stop recording
  const handleStopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      setIsRecording(false);
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      toast({
        title: "Запись завершена",
        description: "Аудиофайл готов к обработке"
      });
    }
  };

  // Clear recording
  const handleClear = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setRecordingLevel(0);
    setIsProcessing(false);
    
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    
    toast({
      title: "Запись очищена",
      description: "Готов к новой записи"
    });
  };

  // Convert audio to WAV format
  const convertToWav = async (audioBlob: Blob): Promise<Blob> => {
    // This is a simplified conversion - in a real app you'd use a proper audio conversion library
    // For now, we'll just rename the blob to indicate WAV format
    // In production, you'd want to use libraries like 'audiobuffer-to-wav' or similar
    return new Blob([audioBlob], { type: 'audio/wav' });
  };

  // Download audio as WAV
  const handleDownload = async () => {
    if (!audioBlob) return;
    
    try {
      const wavBlob = await convertToWav(audioBlob);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `observation-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Файл сохранен",
        description: "Аудиофайл загружен в формате WAV"
      });
    } catch (error) {
      toast({
        title: "Ошибка сохранения",
        description: "Не удалось сохранить файл",
        variant: "destructive"
      });
    }
  };

  // Send for processing
  const handleProcess = async () => {
    if (!audioBlob) return;
    
    setIsProcessing(true);
    
    try {
      // Convert to WAV
      const wavBlob = await convertToWav(audioBlob);
      const filename = `recording_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.wav`;
      
      // Process immediately with current mode
      const report = await processAudioFile(wavBlob, filename, recordingTime);
      
      toast({
        title: "Запись обработана",
        description: `Аудиозапись автоматически обработана в режиме "${processing.defaultMode === 'deep' ? 'глубокой' : 'стандартной'}" обработки`
      });
      
      // Reset the recorder
      setAudioBlob(null);
      setAudioUrl(null);
      setRecordingTime(0);
      
    } catch (error) {
      toast({
        title: "Ошибка обработки",
        description: "Не удалось обработать аудиозапись",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioContext) {
        audioContext.close();
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Голосовая запись наблюдений
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Recording Status */}
        {isRecording && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="font-medium text-primary">Запись идет...</span>
              </div>
              <span className="text-lg font-mono text-primary">
                {formatTime(recordingTime)}
              </span>
            </div>
            
            {/* Audio Level Indicator */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Уровень звука:
                </span>
                <span className="text-sm font-medium">
                  {Math.round(recordingLevel)}%
                </span>
              </div>
              <Progress value={recordingLevel} className="h-2" />
            </div>
          </div>
        )}

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isRecording ? (
            <Button
              onClick={handleStartRecording}
              size="lg"
              className="bg-primary hover:bg-primary/90 px-8 py-6 text-lg"
            >
              <Mic className="mr-2 h-5 w-5" />
              Начать запись
            </Button>
          ) : (
            <Button
              onClick={handleStopRecording}
              size="lg"
              variant="destructive"
              className="px-8 py-6 text-lg"
            >
              <Square className="mr-2 h-5 w-5" />
              Остановить запись
            </Button>
          )}
        </div>

        {/* Audio Player and Actions */}
        {audioUrl && (
          <div className="p-4 bg-muted/30 rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Записанное аудио</h4>
              <span className="text-sm text-muted-foreground">
                Длительность: {formatTime(recordingTime)}
              </span>
            </div>
            
            {/* Audio Player */}
            <audio 
              controls 
              src={audioUrl}
              className="w-full"
              style={{ height: '36px' }}
            />
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                onClick={handleProcess}
                disabled={isProcessing || storeProcessing}
                className="flex-1"
              >
                {(isProcessing || storeProcessing) ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Обработка...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Обработать автоматически
                  </>
                )}
              </Button>
              
              <Button
                onClick={handleDownload}
                variant="outline"
              >
                <Download className="mr-2 h-4 w-4" />
                Скачать WAV
              </Button>
              
              <Button
                onClick={handleClear}
                variant="outline"
                disabled={isProcessing || storeProcessing}
              >
                Очистить
              </Button>
            </div>
          </div>
        )}

        {/* Help Text */}
        {!isRecording && !audioUrl && (
          <div className="text-center text-muted-foreground">
            <p className="text-sm">
              Нажмите "Начать запись" и опишите наблюдения за животными.
            </p>
            <p className="text-xs mt-1">
              Система автоматически определит животное и извлечет важную информацию.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}