import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useObservationStore } from '@/store/observation-store';
import { Search, Filter, Eye, AlertTriangle, CheckCircle, Clock, Thermometer, Scale, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface ObservationHistoryProps {
  animalId?: string;
  compact?: boolean;
  maxItems?: number;
}

export function ObservationHistory({ animalId, compact = false, maxItems }: ObservationHistoryProps) {
  const { 
    observations, 
    animals, 
    filters, 
    setFilters, 
    getFilteredObservations,
    getAnimalObservations 
  } = useObservationStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Get observations based on animalId or filters
  const displayObservations = animalId 
    ? getAnimalObservations(animalId)
    : getFilteredObservations();

  // Apply search filter
  const filteredObservations = displayObservations
    .filter(obs => 
      searchQuery === '' || 
      obs.rawText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animals.find(a => a.id === obs.animalId)?.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice(0, maxItems || displayObservations.length);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-primary" />;
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'flagged':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-muted-foreground animate-pulse" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Завершено';
      case 'verified':
        return 'Проверено';
      case 'flagged':
        return 'Отмечено';
      case 'processing':
        return 'Обработка';
      default:
        return status;
    }
  };

  const getAnimalName = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId);
    return animal ? `${animal.name} (${animal.species})` : 'Неизвестное животное';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-primary';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-destructive';
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            {animalId ? 'История наблюдений' : 'Все наблюдения'}
            <Badge variant="outline" className="ml-2">
              {filteredObservations.length}
            </Badge>
          </CardTitle>
          
          {!compact && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Фильтры
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        {!compact && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Поиск по тексту или животному..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-muted/30 rounded-lg">
                {!animalId && (
                  <Select
                    value={filters.animalId || ''}
                    onValueChange={(value) => setFilters({ animalId: value || undefined })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Все животные" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Все животные</SelectItem>
                      {animals.map(animal => (
                        <SelectItem key={animal.id} value={animal.id}>
                          {animal.name} ({animal.species})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <Select
                  value={filters.status || ''}
                  onValueChange={(value) => setFilters({ status: value as any || undefined })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Все статусы" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Все статусы</SelectItem>
                    <SelectItem value="completed">Завершено</SelectItem>
                    <SelectItem value="verified">Проверено</SelectItem>
                    <SelectItem value="flagged">Отмечено</SelectItem>
                    <SelectItem value="processing">Обработка</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters({ animalId: undefined, status: undefined })}
                >
                  Сбросить фильтры
                </Button>
              </div>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent>
        <ScrollArea className={cn("w-full", compact ? "h-64" : "h-96")}>
          {filteredObservations.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <Eye className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">Нет наблюдений</p>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? 'Попробуйте изменить поисковый запрос' : 'Начните записывать наблюдения'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredObservations.map((observation, index) => (
                <div key={observation.id}>
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(observation.status)}
                        <Badge variant="outline" className="text-xs">
                          {getStatusText(observation.status)}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs text-white",
                            getConfidenceColor(observation.confidence)
                          )}
                        >
                          {Math.round(observation.confidence * 100)}% точность
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(observation.timestamp), 'dd MMMM yyyy, HH:mm', { locale: ru })}
                      </span>
                    </div>

                    {/* Animal Info */}
                    {!animalId && (
                      <div className="text-sm font-medium text-primary">
                        {getAnimalName(observation.animalId)}
                      </div>
                    )}

                    {/* Transcription */}
                    <p className="text-sm leading-relaxed">
                      {observation.rawText}
                    </p>

                    {/* Extracted Entities */}
                    {Object.keys(observation.entities).length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-muted/20 rounded-lg">
                        {observation.entities.vitals && (
                          <div className="flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-muted-foreground" />
                            <div className="text-xs">
                              {observation.entities.vitals.temperature_c && (
                                <span>
                                  Температура: {observation.entities.vitals.temperature_c}°C
                                  {(observation.entities.vitals.temperature_c < 35 || 
                                    observation.entities.vitals.temperature_c > 39.5) && (
                                    <AlertTriangle className="w-3 h-3 inline ml-1 text-destructive" />
                                  )}
                                </span>
                              )}
                              {observation.entities.vitals.weight_kg && (
                                <span className="block">
                                  Вес: {observation.entities.vitals.weight_kg} кг
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {observation.entities.behavior && (
                          <div className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-muted-foreground" />
                            <div className="text-xs">
                              Поведение: {observation.entities.behavior.type}
                              {observation.entities.behavior.intensity && (
                                <span className="text-muted-foreground">
                                  {' • '}{observation.entities.behavior.intensity}
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {observation.entities.feeding && (
                          <div className="flex items-center gap-2">
                            <Scale className="w-4 h-4 text-muted-foreground" />
                            <div className="text-xs">
                              Кормление: {observation.entities.feeding.food}
                              {observation.entities.feeding.amount_g && (
                                <span className="text-muted-foreground">
                                  {' • '}{observation.entities.feeding.amount_g}г
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {observation.entities.location && (
                          <div className="text-xs text-muted-foreground">
                            📍 {observation.entities.location.enclosure}
                            {observation.entities.location.zone && (
                              <span> • {observation.entities.location.zone}</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Alert */}
                    {observation.entities.alert && (
                      <div className="p-2 bg-destructive/10 border border-destructive/20 rounded-lg">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-destructive" />
                          <Badge variant="destructive" className="text-xs">
                            {observation.entities.alert.severity}
                          </Badge>
                          <span className="text-sm text-destructive">
                            {observation.entities.alert.message}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {index < filteredObservations.length - 1 && (
                    <Separator className="my-4" />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {maxItems && filteredObservations.length >= maxItems && (
          <div className="mt-3 pt-3 border-t">
            <Button variant="outline" size="sm" className="w-full">
              Показать все наблюдения ({displayObservations.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}