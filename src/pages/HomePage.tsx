import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Mic, Upload, Brain, Zap, Shield } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Mic className="h-8 w-8" />,
      title: "Голосовые наблюдения",
      description: "Записывайте наблюдения голосом в режиме реального времени с автоматической транскрипцией"
    },
    {
      icon: <Upload className="h-8 w-8" />,
      title: "Загрузка файлов",
      description: "Обработка аудиофайлов с извлечением ключевой информации о животных"
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: "ИИ-анализ",
      description: "Автоматическое извлечение данных о поведении, здоровье и активности животных"
    },
    {
      icon: <Activity className="h-8 w-8" />,
      title: "Мониторинг в реальном времени",
      description: "Отслеживание показателей здоровья и поведения с системой уведомлений"
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Быстрая обработка",
      description: "Обработка 5-минутного аудио менее чем за 90 секунд только на CPU"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Высокая точность",
      description: "WER < 20% и точность извлечения сущностей > 75%"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-6 py-16">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="outline" className="mb-4">
              Система мониторинга зоопарка
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              AI-ассистент для смотрителей зоопарка
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Превращайте голосовые наблюдения в структурированные записи и аналитические отчёты. 
              Профессиональная система мониторинга животных с поддержкой ИИ.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => navigate('/dashboard')}
                className="bg-primary hover:bg-primary/90"
              >
                <Activity className="mr-2 h-5 w-5" />
                Открыть панель управления
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => navigate('/dashboard')}
              >
                Демо-версия
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Основные возможности</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Современные технологии ИИ для эффективного мониторинга и ухода за животными
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary">
                  {feature.icon}
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Tech Specs Section */}
      <div className="bg-muted/30">
        <div className="container mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Технические характеристики</h2>
            <p className="text-lg text-muted-foreground">
              Оптимизировано для работы без GPU с высокой производительностью
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">&lt; 20%</div>
              <div className="text-lg font-medium mb-1">Word Error Rate</div>
              <div className="text-muted-foreground">Точность распознавания речи</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">&gt; 75%</div>
              <div className="text-lg font-medium mb-1">Точность извлечения</div>
              <div className="text-muted-foreground">Сущностей и данных</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">&lt; 90с</div>
              <div className="text-lg font-medium mb-1">Время обработки</div>
              <div className="text-muted-foreground">5-минутного аудио</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Готовы начать работу?</h2>
          <p className="text-xl mb-8 opacity-90">
            Присоединяйтесь к современной системе мониторинга животных
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => navigate('/dashboard')}
            className="bg-white text-primary hover:bg-white/90"
          >
            <Activity className="mr-2 h-5 w-5" />
            Начать работу
          </Button>
        </div>
      </div>
    </div>
  );
} 