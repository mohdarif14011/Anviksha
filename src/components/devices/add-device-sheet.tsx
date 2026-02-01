'use client';

import { useState, useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';

// Options for form dropdowns
const cropTypeOptions = ['Corn', 'Wheat', 'Soybeans', 'Rice', 'Potatoes', 'Cotton', 'Sugarcane', 'Barley', 'Grapes', 'Apples', 'Tomatoes', 'Lettuce'];
const cropStageOptions = ['Planting', 'Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening', 'Harvest', 'Dormant'];
const soilTypeOptions = ['Loamy', 'Sandy', 'Clay', 'Silty', 'Peaty', 'Chalky', 'Gravelly', 'Laterite'];
const irrigationMethodOptions = ['Drip', 'Sprinkler', 'Flood', 'Furrow', 'Center Pivot', 'Sub-irrigation', 'Manual'];
const waterSourceOptions = ['Well', 'River', 'Canal', 'Reservoir', 'Rainwater Harvesting', 'Municipal Supply', 'Pond'];
const fieldSizeUnitOptions = ['Acres', 'Hectares', 'Square Meters', 'Square Feet'];

// Zod schema for the entire form
const formSchema = z.object({
  location: z.string().min(1, 'Device location is required.'),
  deviceName: z.string().min(1, 'Device name is required.'),
  cropType: z.string().min(1, 'Crop type is required.'),
  cropStage: z.string().min(1, 'Crop stage is required.'),
  fieldSizeValue: z.string().min(1, 'Field size is required.'),
  fieldSizeUnit: z.string().min(1, 'Unit is required.'),
  soilType: z.string().min(1, 'Soil type is required.'),
  irrigationMethod: z.string().min(1, 'Irrigation method is required.'),
  waterSource: z.string().min(1, 'Water source is required.'),
});

type FormSchemaType = z.infer<typeof formSchema>;

export type DeviceCreationData = FormSchemaType;

interface AddDeviceSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDeviceAdd: (deviceDetails: DeviceCreationData) => void;
}

const MapLoader = ({
  form,
  t,
  apiKey,
}: {
  form: UseFormReturn<FormSchemaType>;
  t: (key: string) => string;
  apiKey: string;
}) => {
  const { toast } = useToast();
  const [mapCenter, setMapCenter] = useState({ lat: 51.0834196, lng: 10.4234469 });
  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number } | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
  });

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setMarkerPosition({ lat, lng });

      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK') {
          if (results && results[0]) {
            form.setValue('location', results[0].formatted_address, { shouldValidate: true });
          } else {
            form.setValue('location', `${lat.toFixed(6)}, ${lng.toFixed(6)}`, { shouldValidate: true });
            toast({ variant: 'destructive', title: 'Could not find address', description: 'Saving coordinates instead.' });
          }
        } else {
          form.setValue('location', `${lat.toFixed(6)}, ${lng.toFixed(6)}`, { shouldValidate: true });
          toast({ variant: 'destructive', title: `Geocode was not successful: ${status}`, description: 'Saving coordinates instead.' });
        }
      });
    }
  };

  if (loadError) {
    return (
       <FormField
        control={form.control}
        name="location"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('devices.device_location_label')}</FormLabel>
            <FormControl>
                <Input placeholder={t('devices.device_location_placeholder')} {...field} />
            </FormControl>
             <FormDescription className="text-destructive">
              {t('devices.maps_api_key_error')}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    )
  }

  return (
     <FormField
      control={form.control}
      name="location"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('devices.device_location_label')}</FormLabel>
          <FormControl>
            <div>
              {!isLoaded ? (
                <>
                    <Skeleton className="h-64 w-full" />
                    <Input
                      readOnly
                      value={field.value || ''}
                      placeholder={t('devices.device_location_placeholder_map')}
                      className="mt-2 bg-muted"
                    />
                </>
              ) : (
                <div className="h-64 w-full rounded-md overflow-hidden border">
                  <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={mapCenter}
                    zoom={6}
                    onClick={handleMapClick}
                  >
                    {markerPosition && <Marker position={markerPosition} />}
                  </GoogleMap>
                </div>
              )}
              <Input
                readOnly
                value={field.value || ''}
                placeholder={t('devices.device_location_placeholder_map')}
                className="mt-2"
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};


const LocationMapPicker = ({
  form,
  t,
}: {
  form: UseFormReturn<FormSchemaType>;
  t: (key: string) => string;
}) => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    return (
      <FormField
        control={form.control}
        name="location"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('devices.device_location_label')}</FormLabel>
            <FormControl>
              <Input placeholder={t('devices.device_location_placeholder')} {...field} />
            </FormControl>
            <FormDescription>
              {t('devices.maps_api_key_missing')}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    );
  }

  return <MapLoader form={form} t={t} apiKey={apiKey} />;
};


export function AddDeviceSheet({ isOpen, onOpenChange, onDeviceAdd }: AddDeviceSheetProps) {
  const { t } = useI18n();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: '',
      deviceName: '',
      cropType: '',
      cropStage: '',
      fieldSizeValue: '',
      fieldSizeUnit: 'Acres',
      soilType: '',
      irrigationMethod: '',
      waterSource: '',
    },
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    const getCameraPermission = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: t('devices.camera_access_denied_title'),
          description: t('devices.camera_access_denied_desc'),
        });
      }
    };

    if (isOpen && step === 1) {
      getCameraPermission();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen, step, toast, t]);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      form.reset();
      setHasCameraPermission(null);
    }
  }, [isOpen, form]);

  const onAddDeviceSubmit = (values: FormSchemaType) => {
    onDeviceAdd(values);
    toast({
      title: t('devices.device_added_title'),
      description: `${values.deviceName} at ${values.location}`,
    });
    onOpenChange(false);
  };

  const handleNextStep = () => setStep(prev => prev + 1);
  const handlePrevStep = () => setStep(prev => prev - 1);
  const handleClose = (open: boolean) => onOpenChange(open);

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              {hasCameraPermission === false && <div className="absolute inset-0 flex items-center justify-center bg-black/50"><p className="text-white">{t('devices.camera_permission_needed')}</p></div>}
              {hasCameraPermission === null && <div className="absolute inset-0 flex items-center justify-center"><p className="text-muted-foreground">{t('devices.requesting_camera')}</p></div>}
            </div>
            {hasCameraPermission === false && <Alert variant="destructive"><AlertTitle>{t('devices.camera_access_required_title')}</AlertTitle><AlertDescription>{t('devices.camera_access_required_desc')}</AlertDescription></Alert>}
          </div>
        );
      case 2:
        return (
          <>
            <FormField control={form.control} name="deviceName" render={({ field }) => (<FormItem><FormLabel>{t('devices.device_name_label')}</FormLabel><FormControl><Input placeholder={t('devices.device_name_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>)} />
            <LocationMapPicker form={form} t={t} />
          </>
        );
      case 3:
        return (
          <>
            <FormField control={form.control} name="cropType" render={({ field }) => (<FormItem><FormLabel>{t('ai_tasks.crop_type')}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.crop_type_placeholder')} /></SelectTrigger></FormControl><SelectContent>{cropTypeOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="cropStage" render={({ field }) => (<FormItem><FormLabel>{t('ai_tasks.crop_stage')}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.crop_stage_placeholder')} /></SelectTrigger></FormControl><SelectContent>{cropStageOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <div className="grid grid-cols-3 gap-2 items-end">
              <FormField control={form.control} name="fieldSizeValue" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>{t('ai_tasks.field_size')}</FormLabel><FormControl><Input type="number" placeholder={t('ai_tasks.field_size_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="fieldSizeUnit" render={({ field }) => (<FormItem><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.field_unit_placeholder')} /></SelectTrigger></FormControl><SelectContent>{fieldSizeUnitOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select></FormItem>)} />
            </div>
            <FormField control={form.control} name="soilType" render={({ field }) => (<FormItem><FormLabel>{t('ai_tasks.soil_type')}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.soil_type_placeholder')} /></SelectTrigger></FormControl><SelectContent>{soilTypeOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="irrigationMethod" render={({ field }) => (<FormItem><FormLabel>{t('ai_tasks.irrigation')}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.irrigation_method_placeholder')} /></SelectTrigger></FormControl><SelectContent>{irrigationMethodOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="waterSource" render={({ field }) => (<FormItem><FormLabel>{t('ai_tasks.water_source')}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('ai_tasks.water_source_placeholder')} /></SelectTrigger></FormControl><SelectContent>{waterSourceOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
          </>
        );
      default:
        return null;
    }
  };
  
  const titles = [t('devices.step1_title'), t('devices.step2_title'), t('devices.step3_title')];
  const descriptions = [t('devices.step1_desc'), t('devices.step2_desc'), t('devices.step3_desc')];


  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="h-[90vh] flex flex-col">
        <SheetHeader>
          <SheetTitle>{titles[step - 1]}</SheetTitle>
          <SheetDescription>{descriptions[step - 1]}</SheetDescription>
        </SheetHeader>
        <div className="flex-grow overflow-auto py-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddDeviceSubmit)} className="space-y-4" id="add-device-form">
              {renderStepContent()}
            </form>
          </Form>
        </div>
        <SheetFooter className='flex-row'>
          {step > 1 && <Button variant="outline" onClick={handlePrevStep}><ArrowLeft className="mr-2 h-4 w-4" />{t('common.back')}</Button>}
          <div className='flex-grow'>
            {step === 1 && <Button className="w-full" onClick={handleNextStep} disabled={hasCameraPermission !== true}>{t('devices.simulate_scan_button')}</Button>}
            {step === 2 && <Button className="w-full" onClick={handleNextStep}>{t('common.next')}</Button>}
            {step === 3 && <Button className="w-full" type="submit" form="add-device-form">{t('common.save')}</Button>}
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
