import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AudioRecorder } from '@/components/AudioRecorder';
import { FileUpload } from '@/components/FileUpload';
import { AnimalCard } from '@/components/AnimalCard';
import RoleSwitcher from '@/components/RoleSwitcher';
import { useObservationStore } from '@/store/observation-store';
import { useUserStore } from '@/store/user-store';
import { useAudioStore } from '@/store/audio-store';
import { Activity, Upload, Mic, Users, Clock, Settings, FileAudio } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { 
    animals, 
    observations,
    setSelectedAnimal
  } = useObservationStore();
  
  const { role } = useUserStore();
  const { reports } = useAudioStore();

  const [selectedTab, setSelectedTab] = useState(role === 'admin' ? 'overview' : 'recording');

  // Mock data for charts
  const temperatureData = [
    { time: '06:00', temperature: 36.8 },
    { time: '09:00', temperature: 37.2 },
    { time: '12:00', temperature: 37.8 },
    { time: '15:00', temperature: 38.1 },
    { time: '18:00', temperature: 37.5 },
    { time: '21:00', temperature: 37.0 },
  ];

  const activityData = [
    { animal: 'Жужа', observations: 12 },
    { animal: 'Симба', observations: 8 },
    { animal: 'Майя', observations: 15 },
  ];

  const handleAnimalSelect = (animal: any) => {
    setSelectedAnimal(animal);
    // Navigate to animal profile (placeholder)
    console.log('Navigate to animal profile:', animal.id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                {role === 'admin' ? 'Панель администратора' : 'Система мониторинга зоопарка'}
              </h1>
              <p className="text-muted-foreground">
                {role === 'admin' 
                  ? 'Управление обработкой и анализ данных'
                  : 'AI-ассистент для смотрителей'
                }
              </p>
            </div>
            <div className="flex items-center gap-4">
              <RoleSwitcher />
              {role === 'admin' && (
                <Link to="/admin">
                  <Button variant="outline" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Панель админа
                  </Button>
                </Link>
              )}
              <Badge variant="outline" className="flex items-center gap-1">
                <FileAudio className="w-3 h-3" />
                {reports.length} записей
              </Badge>
              {role === 'admin' && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {animals.length} животных
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-6">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className={`grid w-full ${role === 'admin' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {role === 'admin' ? (
              <TabsTrigger value="overview">Обзор</TabsTrigger>
            ) : (
              <>
                <TabsTrigger value="recording">Запись</TabsTrigger>
                <TabsTrigger value="upload">Загрузка</TabsTrigger>
              </>
            )}
          </TabsList>

          {/* Overview Tab - Admin Only */}
          {role === 'admin' && (
            <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Всего животных
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{animals.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Активных в системе
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Наблюдений сегодня
                  </CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{observations.length}</div>
                  <p className="text-xs text-muted-foreground">
                    +2 за последний час
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Время работы
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">8:42</div>
                  <p className="text-xs text-muted-foreground">
                    Часов сегодня
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Температурный мониторинг</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={temperatureData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="temperature" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Активность наблюдений</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={activityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="animal" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="observations" fill="hsl(var(--primary))" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Animals Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Животные под наблюдением</h2>
                <Button variant="outline" size="sm">
                  Добавить животное
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {animals.map(animal => (
                  <AnimalCard
                    key={animal.id}
                    animal={animal}
                    onViewProfile={handleAnimalSelect}
                    showDetails
                  />
                ))}
              </div>
            </div>
          </TabsContent>
          )}

          {/* Recording Tab - User Only */}
          {role !== 'admin' && (
            <TabsContent value="recording" className="space-y-6">
              <div className="max-w-4xl mx-auto">
                <AudioRecorder />
              </div>
            </TabsContent>
          )}

          {/* Upload Tab - User Only */}
          {role !== 'admin' && (
            <TabsContent value="upload" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <FileUpload />
                </div>
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Последние результаты</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {observations.slice(0, 5).map(obs => (
                          <div key={obs.id} className="p-3 border rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-muted-foreground">
                                {new Date(obs.timestamp).toLocaleTimeString('ru')}
                              </span>
                            </div>
                            <p className="text-sm line-clamp-2">
                              {obs.rawText}
                            </p>
                          </div>
                        ))}
                        {observations.length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Пока нет обработанных файлов
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}