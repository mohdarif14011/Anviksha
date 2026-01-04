'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Leaf,
  Milestone,
  Scaling,
  Layers,
  Droplets,
  Waves,
  Pencil,
  Loader,
  CalendarDays,
  Droplet,
} from 'lucide-react';
import type { CropInfo } from '@/lib/types';
import { CropInfoForm } from '@/components/ai-tasks/crop-info-form';
import { getIrrigationRecommendation, type IrrigationRecommendationOutput } from '@/ai/flows/get-irrigation-recommendation-flow';
import { mockSensorData } from '@/lib/mock-data';
import { getWeather, type GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

const cropInfoItems = [
  {
    key: 'cropType',
    label: 'Crop Type',
    icon: Leaf,
  },
  {
    key: 'cropStage',
    label: 'Crop Stage',
    icon: Milestone,
  },
  {
    key: 'fieldSize',
    label: 'Field Size',
    icon: Scaling,
  },
  {
    key: 'soilType',
    label: 'Soil Type',
    icon: Layers,
  },
  {
    key: 'irrigationMethod',
    label: 'Irrigation',
    icon: Droplets,
  },
  {
    key: 'waterSource',
    label: 'Water Source',
    icon: Waves,
  },
] as const;

function IrrigationRecommendation({ cropInfo }: { cropInfo: CropInfo | null }) {
  const [recommendation, setRecommendation] = useState<IrrigationRecommendationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendation = useCallback(async (currentCropInfo: CropInfo) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Fetch weather
      const weather = await getWeather({ location: 'Weilburg, Germany' });
      if (!weather || !weather.forecast) {
        throw new Error('Could not fetch weather data.');
      }

      // 2. Prepare inputs for the AI flow
      const input = {
        cropInfo: {
          cropType: currentCropInfo.cropType,
          cropStage: currentCropInfo.cropStage,
          soilType: currentCropInfo.soilType,
          irrigationMethod: currentCropInfo.irrigationMethod,
        },
        sensorData: {
          soilMoisture: mockSensorData.soilMoisture,
          soilTemperature: mockSensorData.soilTemperature,
        },
        weatherForecast: weather.forecast.map(day => ({
          day: day.day,
          highTemp: day.highTemp,
          humidity: day.humidity,
          totalPrecipitation: day.totalPrecipitation,
        })),
      };

      // 3. Get recommendation
      const result = await getIrrigationRecommendation(input);
      setRecommendation(result);

    } catch (e) {
      console.error(e);
      setError('Failed to generate irrigation recommendation. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (cropInfo) {
      fetchRecommendation(cropInfo);
    }
  }, [cropInfo, fetchRecommendation]);

  const placeholderText = "Please fill out your crop and field information above to receive AI-powered recommendations.";

  if (!cropInfo) {
    return <p className="text-muted-foreground">{placeholderText}</p>;
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <div className="flex gap-4 pt-4">
            <Skeleton className="h-16 w-1/2" />
            <Skeleton className="h-16 w-1/2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
        <div className="text-destructive text-center p-4 border border-destructive/50 rounded-lg">
            <p>{error}</p>
            <Button onClick={() => cropInfo && fetchRecommendation(cropInfo)} variant="link">Try again</Button>
        </div>
    );
  }

  if (recommendation) {
    return (
        <div className="space-y-4">
            <p className="leading-relaxed">{recommendation.recommendation}</p>
            <div className="grid grid-cols-2 gap-4 pt-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Irrigation</CardTitle>
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {format(new Date(recommendation.nextIrrigationDate), "MMM dd")}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {format(new Date(recommendation.nextIrrigationDate), "EEEE")}
                        </p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Water Amount</CardTitle>
                        <Droplet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {recommendation.waterAmountLiters}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Liters / hectare
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
  }

  return null;
}

export default function AiTasksPage() {
  const [cropInfo, setCropInfo] = useState<CropInfo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isInitialSetup, setIsInitialSetup] = useState(false);

  useEffect(() => {
    // In a real app, this would be loaded from localStorage or an API
    const savedCropInfo = localStorage.getItem('cropInfo');
    if (savedCropInfo) {
      setCropInfo(JSON.parse(savedCropInfo));
    } else {
      setIsFormOpen(true);
      setIsInitialSetup(true);
    }
  }, []);

  const handleFormSave = (data: CropInfo) => {
    setCropInfo(data);
    localStorage.setItem('cropInfo', JSON.stringify(data));
    setIsFormOpen(false);
    if(isInitialSetup) {
      setIsInitialSetup(false);
    }
  };

  const handleFormOpenChange = (open: boolean) => {
    // Allow closing the form even during initial setup
    setIsFormOpen(open);
    if (isInitialSetup && !open) {
      // If the user closes the initial setup form without saving,
      // we still mark it as seen so it doesn't pop up again.
      setIsInitialSetup(false);
    }
  }

  const placeholderText = "Please fill out your crop and field information above to receive AI-powered recommendations.";

  return (
    <div className="p-4 space-y-4">
      {cropInfo ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Crop & Field Info</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsFormOpen(true)}>
              <Pencil className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 pt-0">
            <div className="grid grid-cols-3 gap-2 text-xs">
              {cropInfoItems.map((item) => (
                <div key={item.key} className="flex items-center gap-1.5 p-1 rounded-md bg-muted/50">
                  <item.icon className="h-3 w-3 text-muted-foreground" />
                  <div className="flex flex-col">
                    <span className="text-muted-foreground font-medium">
                      {item.label}
                    </span>
                    <span className="font-semibold">
                      {cropInfo[item.key]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
           <CardHeader className="flex flex-row items-center justify-between p-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Crop & Field Info</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={() => setIsFormOpen(true)}>
              <Pencil className="h-4 w-4 mr-2" />
              Add Info
            </Button>
          </CardHeader>
          <CardContent className="p-3 pt-0">
             <div className="grid grid-cols-3 gap-2 text-xs">
                {cropInfoItems.map((item) => (
                  <div key={item.key} className="flex items-center gap-1.5 p-1 rounded-md bg-muted/50">
                    <item.icon className="h-3 w-3 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span className="text-muted-foreground font-medium">
                        {item.label}
                      </span>
                      <span className="font-semibold text-muted-foreground/80">--</span>
                    </div>
                  </div>
                ))}
              </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="irrigation" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="irrigation">Irrigation</TabsTrigger>
          <TabsTrigger value="fertilizers">Fertilizers</TabsTrigger>
        </TabsList>
        <TabsContent value="irrigation" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Irrigation Schedule</CardTitle>
              <CardDescription>
                AI-powered irrigation recommendations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <IrrigationRecommendation cropInfo={cropInfo} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="fertilizers" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Fertilizer Plan</CardTitle>
              <CardDescription>
                AI-powered fertilizer application plan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className={!cropInfo ? 'text-muted-foreground' : ''}>
                {cropInfo ? 'Your AI-powered fertilizer plan will be displayed here soon.' : placeholderText}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CropInfoForm
        isOpen={isFormOpen}
        onSave={handleFormSave}
        onOpenChange={handleFormOpenChange}
        initialData={cropInfo}
        isInitialSetup={isInitialSetup}
      />
    </div>
  );
}
