import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useObservationStore } from '@/store/observation-store';
import { AlertTriangle, Thermometer, Activity, Scale, Heart, Eye, Check } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface AlertsPanelProps {
  compact?: boolean;
  maxItems?: number;
}

export function AlertsPanel({ compact = false, maxItems }: AlertsPanelProps) {
  const { alerts, animals, markAlertAsRead, getUnreadAlerts, getCriticalAlerts } = useObservationStore();
  
  const unreadAlerts = getUnreadAlerts();
  const criticalAlerts = getCriticalAlerts();
  const displayAlerts = maxItems ? alerts.slice(0, maxItems) : alerts;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'temperature':
        return <Thermometer className="w-4 h-4" />;
      case 'behavior':
        return <Activity className="w-4 h-4" />;
      case 'weight':
        return <Scale className="w-4 h-4" />;
      case 'health':
        return <Heart className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'destructive';
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'Критический';
      case 'high':
        return 'Высокий';
      case 'medium':
        return 'Средний';
      case 'low':
        return 'Низкий';
      default:
        return severity;
    }
  };

  const getAnimalName = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId);
    return animal ? `${animal.name} (${animal.species})` : 'Неизвестное животное';
  };

  if (displayAlerts.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="h-5 w-5" />
            Уведомления
            <Badge variant="outline" className="ml-auto">
              0
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <Check className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Нет активных уведомлений</p>
              <p className="text-sm text-muted-foreground">
                Все животные в порядке
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="h-5 w-5" />
          Уведомления
          <div className="flex gap-2 ml-auto">
            {criticalAlerts.length > 0 && (
              <Badge variant="destructive">
                {criticalAlerts.length} критических
              </Badge>
            )}
            {unreadAlerts.length > 0 && (
              <Badge variant="default">
                {unreadAlerts.length} новых
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className={cn("w-full", compact ? "h-64" : "h-96")}>
          <div className="space-y-3">
            {displayAlerts.map(alert => (
              <div
                key={alert.id}
                className={cn(
                  "p-3 border rounded-lg transition-colors",
                  !alert.isRead && "bg-muted/30 border-primary/20"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2 rounded-full flex-shrink-0",
                    alert.severity === 'critical' && "bg-destructive/10 text-destructive",
                    alert.severity === 'high' && "bg-destructive/10 text-destructive",
                    alert.severity === 'medium' && "bg-primary/10 text-primary",
                    alert.severity === 'low' && "bg-muted text-muted-foreground"
                  )}>
                    {getAlertIcon(alert.type)}
                  </div>
                  
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getSeverityVariant(alert.severity)} className="text-xs">
                        {getSeverityText(alert.severity)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(alert.timestamp), 'dd MMMM, HH:mm', { locale: ru })}
                      </span>
                      {!alert.isRead && (
                        <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                      )}
                    </div>
                    
                    <h4 className="font-medium text-sm mb-1">
                      {getAnimalName(alert.animalId)}
                    </h4>
                    
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {alert.message}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-2">
                      {!alert.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAlertAsRead(alert.id)}
                          className="text-xs h-auto py-1 px-2"
                        >
                          <Check className="w-3 h-3 mr-1" />
                          Отметить как прочитанное
                        </Button>
                      )}
                      
                      {alert.observationId && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-auto py-1 px-2"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Посмотреть наблюдение
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        
        {maxItems && alerts.length > maxItems && (
          <div className="mt-3 pt-3 border-t">
            <Button variant="outline" size="sm" className="w-full">
              Показать все уведомления ({alerts.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}