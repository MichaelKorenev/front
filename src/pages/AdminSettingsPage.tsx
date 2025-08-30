import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSettingsStore } from '@/store/settings-store';
import { useAudioStore } from '@/store/audio-store';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Settings, Zap, Brain, Clock, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AdminSettingsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { processing, setProcessingMode } = useSettingsStore();
  const { reports } = useAudioStore();

  const handleModeChange = (mode: "standard" | "deep") => {
    setProcessingMode(mode);
    toast({
      title: "Режим обработки изменен",
      description: `Все новые записи будут обрабатываться в ${mode === 'deep' ? 'глубоком' : 'стандартном'} режиме`
    });
  };

  const todayReports = reports.filter(report => {
    const today = new Date().toDateString();
    return new Date(report.createdAt).toDateString() === today;
  });

  const standardReports = todayReports.filter(r => r.processingMode === 'standard');
  const deepReports = todayReports.filter(r => r.processingMode === 'deep');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Настройки администратора</h1>
          <p className="text-muted-foreground">
            Управление режимами обработки аудиозаписей
          </p>
        </div>
      </div>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Текущий режим обработки
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Badge 
              variant={processing.defaultMode === 'deep' ? 'default' : 'secondary'}
              className="text-lg px-4 py-2"
            >
              {processing.defaultMode === 'deep' ? (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Глубокая обработка
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Стандартная обработка
                </>
              )}
            </Badge>
            <div className="text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Последнее изменение: {new Date(processing.lastModeUpdate).toLocaleString('ru')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mode Selection */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Standard Mode */}
        <Card className={processing.defaultMode === 'standard' ? 'ring-2 ring-primary' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Стандартная обработка
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Быстрая обработка с базовым извлечением информации
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Время обработки: ~2-3 минуты</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Точность: ~85%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Базовое извлечение сущностей</span>
                </div>
              </div>
            </div>
            <Button 
              onClick={() => handleModeChange('standard')}
              variant={processing.defaultMode === 'standard' ? 'default' : 'outline'}
              className="w-full"
              disabled={processing.defaultMode === 'standard'}
            >
              {processing.defaultMode === 'standard' ? 'Активный режим' : 'Выбрать режим'}
            </Button>
          </CardContent>
        </Card>

        {/* Deep Mode */}
        <Card className={processing.defaultMode === 'deep' ? 'ring-2 ring-primary' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              Глубокая обработка
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Детальный анализ с расширенным извлечением информации
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Время обработки: ~4-6 минут</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Точность: ~92%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Расширенное извлечение сущностей</span>
                </div>
              </div>
            </div>
            <Button 
              onClick={() => handleModeChange('deep')}
              variant={processing.defaultMode === 'deep' ? 'default' : 'outline'}
              className="w-full"
              disabled={processing.defaultMode === 'deep'}
            >
              {processing.defaultMode === 'deep' ? 'Активный режим' : 'Выбрать режим'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Today's Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Статистика за сегодня
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-2xl font-bold text-primary">{todayReports.length}</div>
              <div className="text-sm text-muted-foreground">Всего обработано</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{standardReports.length}</div>
              <div className="text-sm text-muted-foreground">Стандартная</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{deepReports.length}</div>
              <div className="text-sm text-muted-foreground">Глубокая</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {todayReports.length > 0 ? Math.round(todayReports.reduce((acc, r) => acc + r.confidence, 0) / todayReports.length * 100) : 0}%
              </div>
              <div className="text-sm text-muted-foreground">Средняя точность</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>
          Все новые записи будут автоматически обрабатываться в выбранном режиме.
        </p>
        <p>
          Режим можно изменить в любое время.
        </p>
      </div>
    </div>
  );
}