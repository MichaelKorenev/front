import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useObservationStore, type Animal } from '@/store/observation-store';
import { Calendar, MapPin, AlertTriangle, Activity, Eye } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import { ru } from 'date-fns/locale';

interface AnimalCardProps {
  animal: Animal;
  showDetails?: boolean;
  onViewProfile?: (animal: Animal) => void;
}

export function AnimalCard({ animal, showDetails, onViewProfile }: AnimalCardProps) {
  const { getAnimalObservations, alerts } = useObservationStore();
  
  const observations = getAnimalObservations(animal.id);
  const recentObservations = observations.slice(0, 3);
  const animalAlerts = alerts.filter(alert => alert.animalId === animal.id && !alert.isRead);
  
  const age = animal.dateOfBirth 
    ? differenceInYears(new Date(), new Date(animal.dateOfBirth))
    : null;

  const lastObservation = observations[0];
  const vitals = lastObservation?.entities.vitals;

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage 
              src={`https://images.unsplash.com/photo-${animal.species === 'Жираф' ? '1547036967-23d11aacaee0' : 
                animal.species === 'Лев' ? '1614027164847-7644241fae0' : 
                '1564349683136-cd3881e0b56f'}?w=100&h=100&fit=crop`} 
            />
            <AvatarFallback>
              {animal.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-lg">{animal.name}</CardTitle>
              {animalAlerts.length > 0 && (
                <Badge variant="destructive" className="text-xs">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {animalAlerts.length}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{animal.species}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {animal.enclosure}
              </div>
              {age && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {age} {age === 1 ? 'год' : age < 5 ? 'года' : 'лет'}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Tags */}
        {animal.tags && animal.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {animal.tags.map(tag => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Latest Vitals */}
        {vitals && (
          <div className="p-3 bg-muted/30 rounded-lg">
            <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
              <Activity className="w-4 h-4" />
              Последние показатели
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {vitals.temperature_c && (
                <div>
                  <span className="text-muted-foreground">Температура:</span>
                  <div className="font-medium">
                    {vitals.temperature_c}°C
                    {(vitals.temperature_c < 35 || vitals.temperature_c > 39.5) && (
                      <AlertTriangle className="w-3 h-3 inline ml-1 text-destructive" />
                    )}
                  </div>
                </div>
              )}
              {vitals.weight_kg && (
                <div>
                  <span className="text-muted-foreground">Вес:</span>
                  <div className="font-medium">{vitals.weight_kg} кг</div>
                </div>
              )}
            </div>
            {lastObservation && (
              <p className="text-xs text-muted-foreground mt-2">
                {format(new Date(lastObservation.timestamp), 'dd MMMM, HH:mm', { locale: ru })}
              </p>
            )}
          </div>
        )}

        {/* Recent Observations */}
        {showDetails && recentObservations.length > 0 && (
          <>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Последние наблюдения</h4>
              <div className="space-y-2">
                {recentObservations.map(obs => (
                  <div key={obs.id} className="text-xs p-2 bg-muted/20 rounded">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="outline" className="text-xs">
                        {obs.status === 'completed' ? 'Завершено' : 
                         obs.status === 'verified' ? 'Проверено' : 'Обработка'}
                      </Badge>
                      <span className="text-muted-foreground">
                        {format(new Date(obs.timestamp), 'dd.MM HH:mm', { locale: ru })}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-muted-foreground">
                      {obs.rawText}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Statistics */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{observations.length} наблюдений</span>
          {lastObservation && (
            <span>
              Последнее: {format(new Date(lastObservation.timestamp), 'dd.MM', { locale: ru })}
            </span>
          )}
        </div>

        {/* Action Button */}
        {onViewProfile && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onViewProfile(animal)}
            className="w-full"
          >
            <Eye className="w-4 h-4 mr-2" />
            Просмотр профиля
          </Button>
        )}
      </CardContent>
    </Card>
  );
}