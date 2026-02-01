'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '@/context/app-context';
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
  Table,
  TableBody,
  TableCell,
  TableRow,
} from '@/components/ui/table';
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
} from 'lucide-react';
import type { CropInfo, SensorData } from '@/lib/types';
import { CropInfoForm } from '@/components/ai-tasks/crop-info-form';
import { getIrrigationRecommendation, type IrrigationRecommendationOutput, type IrrigationRecommendationInput } from '@/ai/flows/get-irrigation-recommendation-flow';
import { getFertilizerRecommendation, type FertilizerRecommendationOutput, type FertilizerRecommendationInput } from '@/ai/flows/get-fertilizer-recommendation-flow';
import type { GetWeatherOutput } from '@/ai/flows/get-weather-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { PageHeader } from '@/components/layout/page-header';
import { useI18n } from '@/lib/i18n';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';


const cropInfoItems = [
  {
    key: 'cropType',
    labelKey: 'ai_tasks.crop_type',
    icon: Leaf,
  },
  {
    key: 'cropStage',
    labelKey: 'ai_tasks.crop_stage',
    icon: Milestone,
  },
  {
    key: 'fieldSize',
    labelKey: 'ai_tasks.field_size',
    icon: Scaling,
  },
  {
    key: 'soilType',
    labelKey: 'ai_tasks.soil_type',
    icon: Layers,
  },
  {
    key: 'irrigationMethod',
    labelKey: 'ai_tasks.irrigation',
    icon: Droplets,
  },
  {
    key: 'waterSource',
    labelKey: 'ai_tasks.water_source',
    icon: Waves,
  },
] as const;

function IrrigationRecommendation({
  cropInfo,
  weather,
  sensorData,
  isLoading: isDataLoading,
  error: dataError,
}: {
  cropInfo: CropInfo | null;
  weather: GetWeatherOutput | null;
  sensorData: SensorData | null;
  isLoading: boolean;
  error: string | null;
}) {
  const { t } = useI18n();
  const [recommendation, setRecommendation] = useState<IrrigationRecommendationOutput | null>(null);
  const [isRecoLoading, setIsRecoLoading] = useState(false);
  const [recoError, setRecoError] = useState<string | null>(null);

  const fetchRecommendation = useCallback(async (currentCropInfo: CropInfo, currentWeather: GetWeatherOutput, currentSensorData: SensorData) => {
    setIsRecoLoading(true);
    setRecoError(null);
    setRecommendation(null);
    try {
      const input: IrrigationRecommendationInput = {
        cropInfo: {
          cropType: currentCropInfo.cropType,
          cropStage: currentCropInfo.cropStage,
          soilType: currentCropInfo.soilType,
          irrigationMethod: currentCropInfo.irrigationMethod,
        },
        sensorData: {
          soilMoisture: currentSensorData.soilMoisture,
          soilTemperature: currentSensorData.soilTemperature,
        },
        weatherForecast: currentWeather.forecast.map(day => ({
          day: day.day,
          highTemp: day.highTemp,
          humidity: day.humidity,
          totalPrecipitation: day.totalPrecipitation,
        })),
      };

      const result = await getIrrigationRecommendation(input);
      setRecommendation(result);

    } catch (e) {
      console.error(e);
      setRecoError(t('ai_tasks.error_generating_reco'));
    } finally {
      setIsRecoLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (cropInfo && weather && sensorData) {
      fetchRecommendation(cropInfo, weather, sensorData);
    }
  }, [cropInfo, weather, sensorData, fetchRecommendation]);

  const placeholderText = t('ai_tasks.form_placeholder');

  if (!cropInfo) {
    return <p className="text-muted-foreground">{placeholderText}</p>;
  }
  
  if (!sensorData) {
      return <Skeleton className="h-32 w-full" />
  }

  const isLoading = isDataLoading || isRecoLoading;

  if (isLoading && !recommendation) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <div className="flex gap-4 pt-4">
            <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  const error = dataError || recoError;

  if (error) {
    return (
        <div className="text-destructive text-center p-4 border border-destructive/50 rounded-lg">
            <p>{error}</p>
            {recoError && <Button onClick={() => cropInfo && weather && sensorData && fetchRecommendation(cropInfo, weather, sensorData)} variant="link">{t('ai_tasks.try_again')}</Button>}
        </div>
    );
  }

  if (recommendation && weather && sensorData) {
    const threeDayRainfall = weather.forecast.slice(0, 3).reduce((acc, day) => acc + day.totalPrecipitation, 0);
    const threeDayForecast = weather.forecast.slice(0, 3);
    const minTemp = Math.min(...threeDayForecast.map(d => d.lowTemp));
    const maxTemp = Math.max(...threeDayForecast.map(d => d.highTemp));
    const currentHumidity = weather.forecast[0].humidity;
    
    return (
        <div className="space-y-4">
            {isRecoLoading && <Loader className="animate-spin h-5 w-5 text-primary absolute right-6 top-6" />}
            
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableBody>
                            <TableRow>
                                <TableCell className="font-medium">{t('ai_tasks.current_soil_moisture')}</TableCell>
                                <TableCell>{sensorData.soilMoisture}%</TableCell>
                                <TableCell className="text-right text-muted-foreground text-xs">{t('ai_tasks.moisture_comment')}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-medium">{t('ai_tasks.three_day_rainfall')}</TableCell>
                                <TableCell>{threeDayRainfall.toFixed(1)}mm</TableCell>
                                <TableCell className="text-right text-muted-foreground text-xs">{t('ai_tasks.rainfall_comment')}</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableCell className="font-medium">{t('ai_tasks.temp_and_humidity')}</TableCell>
                                <TableCell>{minTemp}-{maxTemp}°C / {currentHumidity}%</TableCell>
                                <TableCell className="text-right text-muted-foreground text-xs">{t('ai_tasks.temp_comment')}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card className="p-3 bg-muted/50">
                <p className="text-sm text-center text-muted-foreground">
                    {t('ai_tasks.crop_soil_info', { cropStage: cropInfo.cropStage, cropType: cropInfo.cropType, soilType: cropInfo.soilType })}
                </p>
            </Card>
            
            <div className="leading-relaxed space-y-2 pt-2">
              {recommendation.recommendation.split('\n').filter(line => line.trim()).map((line, index) => {
                  if (line.trim().startsWith('*')) {
                      return (
                          <div key={index} className="flex items-start pl-4">
                              <span className="mr-2 mt-1 text-primary">&#8226;</span>
                              <span className="flex-1">{line.replace('*', '').trim()}</span>
                          </div>
                      );
                  }
                  return <p key={index}>{line}</p>;
              })}
            </div>
            <div className="grid grid-cols-1 gap-4 pt-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t('ai_tasks.next_irrigation')}</CardTitle>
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
            </div>
        </div>
    );
  }

  return null;
}

function FertilizerRecommendation({
  cropInfo,
  sensorData,
  isLoading,
  error,
}: {
  cropInfo: CropInfo | null;
  sensorData: SensorData | null;
  isLoading: boolean;
  error: string | null;
}) {
  const { t } = useI18n();
  const [recommendation, setRecommendation] = useState<FertilizerRecommendationOutput | null>(null);
  const [isRecoLoading, setIsRecoLoading] = useState(false);
  const [recoError, setRecoError] = useState<string | null>(null);

  const fetchRecommendation = useCallback(async (currentCropInfo: CropInfo, currentSensorData: SensorData) => {
    setIsRecoLoading(true);
    setRecoError(null);
    setRecommendation(null);
    try {
      const input: FertilizerRecommendationInput = {
        cropType: currentCropInfo.cropType,
        cropStage: currentCropInfo.cropStage,
        soilType: currentCropInfo.soilType,
        sensorData: {
          nitrogen_actual: currentSensorData.nitrogen_actual,
          phosphorus_actual: currentSensorData.phosphorus_actual,
          potassium_actual: currentSensorData.potassium_actual,
        },
      };

      const result = await getFertilizerRecommendation(input);
      setRecommendation(result);

    } catch (e) {
      console.error(e);
      setRecoError(t('ai_tasks.error_generating_fertilizer_reco'));
    } finally {
      setIsRecoLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (cropInfo && sensorData) {
      fetchRecommendation(cropInfo, sensorData);
    }
  }, [cropInfo, sensorData, fetchRecommendation]);

  const placeholderText = t('ai_tasks.form_placeholder');

  if (!cropInfo) {
    return <p className="text-muted-foreground">{placeholderText}</p>;
  }

   if (!sensorData) {
      return <Skeleton className="h-24 w-full" />
  }

  const isPageLoading = isLoading || isRecoLoading;

  if (isPageLoading && !recommendation) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <div className="space-y-2 pt-4 border-t">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  const currentError = error || recoError;

  if (currentError) {
    return (
        <div className="text-destructive text-center p-4 border border-destructive/50 rounded-lg">
            <p>{currentError}</p>
            {recoError && <Button onClick={() => cropInfo && sensorData && fetchRecommendation(cropInfo, sensorData)} variant="link">{t('ai_tasks.try_again')}</Button>}
        </div>
    );
  }

  if (recommendation) {
    return (
        <div className="space-y-4">
            {isRecoLoading && <Loader className="animate-spin h-5 w-5 text-primary absolute right-6 top-6" />}
            
            <div className="leading-relaxed space-y-2 pt-2">
              {recommendation.recommendation.split('\n').filter(line => line.trim()).map((line, index) => {
                  if (line.trim().startsWith('*')) {
                      return (
                          <div key={index} className="flex items-start pl-4">
                              <span className="mr-2 mt-1 text-primary">&#8226;</span>
                              <span className="flex-1">{line.replace('*', '').trim()}</span>
                          </div>
                      );
                  }
                  return <p key={index}>{line}</p>;
              })}
            </div>

            <div className="mt-4 border-t pt-4 space-y-2">
                <div className="flex items-start pl-4">
                    <span className="mr-2 mt-1 text-primary">&#8226;</span>
                    <span className="flex-1">{t('dashboard.urea')}: <span className="font-bold">{recommendation.urea} kg/ha</span></span>
                </div>
                <div className="flex items-start pl-4">
                    <span className="mr-2 mt-1 text-primary">&#8226;</span>
                    <span className="flex-1">{t('dashboard.dap')}: <span className="font-bold">{recommendation.dap} kg/ha</span></span>
                </div>
                <div className="flex items-start pl-4">
                    <span className="mr-2 mt-1 text-primary">&#8226;</span>
                    <span className="flex-1">{t('dashboard.mop')}: <span className="font-bold">{recommendation.mop} kg/ha</span></span>
                </div>
            </div>
        </div>
    );
  }

  return null;
}


export default function AiTasksPage() {
  const { t } = useI18n();
  const { weather, sensorData, isLoading, error, selectedDeviceId } = useAppContext();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isInitialSetup, setIsInitialSetup] = useState(false);

  const cropInfoDocRef = useMemoFirebase(() => {
    if (!user?.uid || !selectedDeviceId) return null;
    return doc(firestore, 'cropInfo', `${user.uid}_${selectedDeviceId}`);
  }, [firestore, user?.uid, selectedDeviceId]);
  
  const { data: cropInfo, isLoading: isCropInfoLoading } = useDoc<CropInfo>(cropInfoDocRef);

  useEffect(() => {
    if (!isCropInfoLoading && !cropInfo && selectedDeviceId) {
      setIsFormOpen(true);
      setIsInitialSetup(true);
    }
  }, [isCropInfoLoading, cropInfo, selectedDeviceId]);

  const handleFormSave = (data: Omit<CropInfo, 'deviceId' | 'userId'>) => {
    if (!user || !selectedDeviceId) return;
    const fullCropInfo = {
        ...data,
        deviceId: selectedDeviceId,
        userId: user.uid,
    }
    // This will be handled by the form now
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

  const pageIsLoading = isLoading || isCropInfoLoading;


  return (
    <>
      <PageHeader title={t('header.ai_tasks')} />
      <div className="p-4 space-y-4">
        {pageIsLoading ? (
            <Skeleton className="h-32 w-full" />
        ) : cropInfo ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between p-3">
              <div className="space-y-1">
                <CardTitle className="text-base">{t('ai_tasks.crop_field_info')}</CardTitle>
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
                        {t(item.labelKey)}
                      </span>
                      <span className="font-semibold">
                        {cropInfo[item.key as keyof CropInfo]}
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
                <CardTitle className="text-base">{t('ai_tasks.crop_field_info')}</CardTitle>
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsFormOpen(true)} disabled={!selectedDeviceId}>
                <Pencil className="h-4 w-4 mr-2" />
                {t('ai_tasks.add_info')}
              </Button>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <div className="grid grid-cols-3 gap-2 text-xs">
                  {cropInfoItems.map((item) => (
                    <div key={item.key} className="flex items-center gap-1.5 p-1 rounded-md bg-muted/50">
                      <item.icon className="h-3 w-3 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="text-muted-foreground font-medium">
                           {t(item.labelKey)}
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
            <TabsTrigger value="irrigation">{t('ai_tasks.irrigation_tab')}</TabsTrigger>
            <TabsTrigger value="fertilizers">{t('ai_tasks.fertilizers_tab')}</TabsTrigger>
          </TabsList>
          <TabsContent value="irrigation" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('ai_tasks.irrigation_schedule_title')}</CardTitle>
                <CardDescription>
                  {t('ai_tasks.irrigation_schedule_desc')}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <IrrigationRecommendation
                  cropInfo={cropInfo}
                  weather={weather}
                  sensorData={sensorData}
                  isLoading={pageIsLoading}
                  error={error}
                />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="fertilizers" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('ai_tasks.fertilizer_plan_title')}</CardTitle>
                <CardDescription>
                  {t('ai_tasks.fertilizer_plan_desc')}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                 <FertilizerRecommendation
                    cropInfo={cropInfo}
                    sensorData={sensorData}
                    isLoading={pageIsLoading}
                    error={error}
                />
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
    </>
  );
}
