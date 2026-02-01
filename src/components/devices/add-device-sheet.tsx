'use client';

import { useState, useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAppContext } from '@/context/app-context';
import { useFirestore, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';


interface AddDeviceSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDeviceAdd: (deviceDetails: { deviceName: string; location: string }) => void;
}

const addDeviceFormSchema = z.object({
  location: z.string().min(1, 'Device location is required.'),
  deviceName: z.string().min(1, 'Device name is required.'),
});

const addFarmFormSchema = z.object({
    farmName: z.string().min(1, 'Farm name is required.'),
});

export function AddDeviceSheet({ isOpen, onOpenChange, onDeviceAdd }: AddDeviceSheetProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const { selectedFarm } = useAppContext();

  const [step, setStep] = useState(1);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const deviceForm = useForm<z.infer<typeof addDeviceFormSchema>>({
    resolver: zodResolver(addDeviceFormSchema),
    defaultValues: {
      location: '',
      deviceName: '',
    },
  });

  const farmForm = useForm<z.infer<typeof addFarmFormSchema>>({
    resolver: zodResolver(addFarmFormSchema),
    defaultValues: {
      farmName: '',
    },
  });


  useEffect(() => {
    let stream: MediaStream | null = null;

    const getCameraPermission = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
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
      deviceForm.reset();
      farmForm.reset();
      setHasCameraPermission(null);
    }
  }, [isOpen, deviceForm, farmForm]);
  
  const handleNextStep = () => {
      if (selectedFarm) {
          setStep(3); // Skip to device details
      } else {
          setStep(2); // Go to add farm
      }
  }

  function onAddFarmSubmit(values: z.infer<typeof addFarmFormSchema>) {
    if (!user) return;
    const newFarm = {
        name: values.farmName,
        location: 'Not set',
        userId: user.uid,
        sensorData: {
            temperature: 0,
            soilMoisture: 0,
            phLevel: 0,
            npk: '0-0-0',
            nitrogen_actual: 0,
            phosphorus_actual: 0,
            potassium_actual: 0,
            electricalConductivity: 0,
            soilTemperature: 0,
        }
    }
    addDocumentNonBlocking(collection(firestore, 'farms'), newFarm);
    toast({
        title: "Farm Added",
        description: `Successfully added ${values.farmName}. Now add your device.`,
    });
    setStep(3);
  }

  function onAddDeviceSubmit(values: z.infer<typeof addDeviceFormSchema>) {
    onDeviceAdd(values);
    toast({
      title: t('devices.device_added_title'),
      description: `${values.deviceName} at ${values.location}`,
    });
    onOpenChange(false);
  };
  
  const handleClose = (open: boolean) => {
    onOpenChange(open);
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="h-[90vh] flex flex-col">
        <SheetHeader>
          <SheetTitle>
            {step === 1 && t('devices.step1_title')}
            {step === 2 && "Step 2: Name Your Farm"}
            {step === 3 && t('devices.step2_title')}
          </SheetTitle>
          <SheetDescription>
            {step === 1 && t('devices.step1_desc')}
            {step === 2 && "First, let's give your farm a name. You can change this later."}
            {step === 3 && t('devices.step2_desc')}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-grow overflow-auto py-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <p className="text-white">{t('devices.camera_permission_needed')}</p>
                    </div>
                )}
                 {hasCameraPermission === null && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-muted-foreground">{t('devices.requesting_camera')}</p>
                    </div>
                )}
              </div>
              {hasCameraPermission === false && (
                <Alert variant="destructive">
                  <AlertTitle>{t('devices.camera_access_required_title')}</AlertTitle>
                  <AlertDescription>
                    {t('devices.camera_access_required_desc')}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
          {step === 2 && (
             <Form {...farmForm}>
              <form onSubmit={farmForm.handleSubmit(onAddFarmSubmit)} className="space-y-4" id="farm-details-form">
                <FormField
                  control={farmForm.control}
                  name="farmName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Farm Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Verdant Valley" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          )}
          {step === 3 && (
             <Form {...deviceForm}>
              <form onSubmit={deviceForm.handleSubmit(onAddDeviceSubmit)} className="space-y-4" id="device-details-form">
                <FormField
                  control={deviceForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('devices.device_location_label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('devices.device_location_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={deviceForm.control}
                  name="deviceName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('devices.device_name_label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('devices.device_name_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          )}
        </div>

        <SheetFooter>
          {step === 1 && (
            <Button className="w-full" onClick={handleNextStep} disabled={hasCameraPermission !== true}>
              {t('devices.simulate_scan_button')}
            </Button>
          )}
          {step === 2 && (
             <Button className="w-full" type="submit" form="farm-details-form">
                Save and Continue
              </Button>
          )}
          {step === 3 && (
            <div className="w-full flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t('common.back')}
              </Button>
              <Button className="flex-grow" type="submit" form="device-details-form">
                {t('common.save')}
              </Button>
            </div>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
