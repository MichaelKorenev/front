import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAudioStore } from "@/store/audio-store";
import { useUserStore } from "@/store/user-store";
import { useSettingsStore } from "@/store/settings-store";
import { useToast } from "@/hooks/use-toast";
import { 
  Edit3, 
  Save, 
  X, 
  FileAudio, 
  Brain, 
  Zap,
  Settings,
  ArrowLeft
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";

interface EditableEntity {
  id: string;
  type: string;
  value: string;
  confidence: number;
}

export default function AdminPage() {
  const { role } = useUserStore();
  const { reports, updateReport } = useAudioStore();
  const { processing } = useSettingsStore();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingEntities, setEditingEntities] = useState<EditableEntity[]>([]);

  // Redirect if not admin
  if (role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const currentReport = selectedReport 
    ? reports.find(r => r.id === selectedReport)
    : null;

  useEffect(() => {
    if (currentReport?.transcript) {
      setEditingText(currentReport.transcript);
    }
    if (currentReport?.entities) {
      const entities: EditableEntity[] = Object.entries(currentReport.entities).map(([type, data], index) => ({
        id: `${type}-${index}`,
        type,
        value: typeof data === 'string' ? data : JSON.stringify(data),
        confidence: currentReport.confidence || 0.85,
      }));
      setEditingEntities(entities);
    }
  }, [currentReport]);

  const handleSaveEdits = () => {
    if (!currentReport) return;
    
    // Convert entities back to proper format
    const updatedEntities = editingEntities.reduce((acc, entity) => {
      try {
        // Try to parse as JSON first, if that fails use as string
        acc[entity.type] = JSON.parse(entity.value);
      } catch {
        acc[entity.type] = entity.value;
      }
      return acc;
    }, {} as any);
    
    // Update the report
    updateReport(currentReport.id, {
      transcript: editingText,
      entities: updatedEntities
    });
    
    toast({
      title: "Изменения сохранены",
      description: "Транскрипт и сущности обновлены",
    });
    
    setIsEditing(false);
  };

  const addEntity = () => {
    const newEntity: EditableEntity = {
      id: `new-${Date.now()}`,
      type: "custom",
      value: "",
      confidence: 0.8,
    };
    setEditingEntities([...editingEntities, newEntity]);
  };

  const removeEntity = (id: string) => {
    setEditingEntities(editingEntities.filter(e => e.id !== id));
  };

  const updateEntity = (id: string, field: keyof EditableEntity, value: string | number) => {
    setEditingEntities(editingEntities.map(e => 
      e.id === id ? { ...e, [field]: value } : e
    ));
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Button 
              variant="outline" 
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Назад
            </Button>
            <h1 className="text-3xl font-bold">Администрирование записей</h1>
          </div>
          <p className="text-muted-foreground">
            Просмотр и редактирование обработанных аудиозаписей
          </p>
        </div>
        <Button onClick={() => navigate('/admin/settings')}>
          <Settings className="h-4 w-4 mr-2" />
          Настройки обработки
        </Button>
      </div>

      {/* Current Processing Mode Info */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {processing.defaultMode === 'deep' ? (
                <Brain className="h-5 w-5 text-purple-500" />
              ) : (
                <Zap className="h-5 w-5 text-yellow-500" />
              )}
              <span className="font-medium">
                Текущий режим обработки: 
                <Badge className="ml-2">
                  {processing.defaultMode === 'deep' ? 'Глубокая' : 'Стандартная'}
                </Badge>
              </span>
            </div>
            <span className="text-sm text-muted-foreground">
              Все новые записи обрабатываются автоматически
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Panel - Report List */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileAudio className="h-5 w-5 text-primary" />
                Обработанные записи
                <Badge variant="secondary">{reports.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {reports.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Обработанных записей пока нет
                </p>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedReport === report.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-muted-foreground/50"
                    }`}
                    onClick={() => setSelectedReport(report.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm truncate">
                        {report.filename}
                      </span>
                      <div className="flex items-center gap-2">
                        {report.processingMode === 'deep' ? (
                          <Brain className="h-3 w-3 text-purple-500" />
                        ) : (
                          <Zap className="h-3 w-3 text-yellow-500" />
                        )}
                        <Badge variant="outline" className="text-xs">
                          {Math.round(report.confidence * 100)}%
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {new Date(report.createdAt).toLocaleString('ru')}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {report.transcript}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Report Details */}
        <div className="lg:col-span-2">
          {currentReport ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileAudio className="h-5 w-5" />
                    {currentReport.filename}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)} size="sm">
                        <Edit3 className="h-4 w-4 mr-2" />
                        Редактировать
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button onClick={handleSaveEdits} size="sm">
                          <Save className="h-4 w-4 mr-2" />
                          Сохранить
                        </Button>
                        <Button 
                          onClick={() => setIsEditing(false)} 
                          variant="outline" 
                          size="sm"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Отмена
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Обработано: {new Date(currentReport.createdAt).toLocaleString('ru')}</span>
                  <span>•</span>
                  <span>Режим: {currentReport.processingMode === 'deep' ? 'Глубокая' : 'Стандартная'}</span>
                  <span>•</span>
                  <span>Точность: {Math.round(currentReport.confidence * 100)}%</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Transcript */}
                <div>
                  <Label className="text-base font-medium">Транскрипт</Label>
                  {isEditing ? (
                    <Textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="mt-2 min-h-[150px]"
                      placeholder="Введите транскрипт..."
                    />
                  ) : (
                    <div className="mt-2 p-4 bg-muted/30 rounded-lg min-h-[150px]">
                      {currentReport.transcript || 'Транскрипт отсутствует'}
                    </div>
                  )}
                </div>

                {/* Entities */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-base font-medium">Извлеченные сущности</Label>
                    {isEditing && (
                      <Button onClick={addEntity} size="sm" variant="outline">
                        Добавить сущность
                      </Button>
                    )}
                  </div>
                  <div className="space-y-3">
                    {editingEntities.length === 0 ? (
                      <p className="text-muted-foreground text-sm">
                        Сущности не найдены
                      </p>
                    ) : (
                      editingEntities.map((entity) => (
                        <div key={entity.id} className="grid grid-cols-3 gap-3 p-3 bg-muted/30 rounded-lg">
                          {isEditing ? (
                            <>
                              <Input
                                value={entity.type}
                                onChange={(e) => updateEntity(entity.id, 'type', e.target.value)}
                                placeholder="Тип сущности"
                              />
                              <Input
                                value={entity.value}
                                onChange={(e) => updateEntity(entity.id, 'value', e.target.value)}
                                placeholder="Значение"
                              />
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="0"
                                  max="1"
                                  step="0.01"
                                  value={entity.confidence}
                                  onChange={(e) => updateEntity(entity.id, 'confidence', parseFloat(e.target.value))}
                                  className="flex-1"
                                />
                                <Button
                                  onClick={() => removeEntity(entity.id)}
                                  variant="outline"
                                  size="sm"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div>
                                <span className="text-sm font-medium">{entity.type}</span>
                              </div>
                              <div>
                                <span className="text-sm">{entity.value}</span>
                              </div>
                              <div>
                                <Badge variant="outline">
                                  {Math.round(entity.confidence * 100)}%
                                </Badge>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FileAudio className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Выберите запись для просмотра</h3>
                <p className="text-muted-foreground">
                  Выберите обработанную запись из списка слева для просмотра и редактирования
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}