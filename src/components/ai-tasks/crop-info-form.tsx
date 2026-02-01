'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { CropInfo } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useFirestore, setDocumentNonBlocking, useUser } from '@/firebase';
import { useAppContext } from '@/context/app-context';
import { doc } from 'firebase/firestore';
import { useEffect } from 'react';

const formSchema = z.object({
  cropType: z.string().min(1, 'Crop type is required.'),
  cropStage: z.string().min(1, 'Crop stage is required.'),
  fieldSizeValue: z.string().min(1, 'Field size is required.'),
  fieldSizeUnit: z.string().min(1, 'Unit is required.'),
  soilType: z.string().min(1, 'Soil type is required.'),
  irrigationMethod: z.string().min(1, 'Irrigation method is required.'),
  waterSource: z.string().min(1, 'Water source is required.'),
});

type FormSchemaType = z.infer<typeof formSchema>;

interface CropInfoFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: Omit<CropInfo, 'deviceId' | 'userId'>) => void;
  initialData: CropInfo | null;
  isInitialSetup: boolean;
}

const cropTypeOptions = ['Corn', 'Wheat', 'Soybeans', 'Rice', 'Potatoes', 'Cotton', 'Sugarcane', 'Barley', 'Grapes', 'Apples', 'Tomatoes', 'Lettuce'];
const cropStageOptions = ['Planting', 'Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening', 'Harvest', 'Dormant'];
const soilTypeOptions = ['Loamy', 'Sandy', 'Clay', 'Silty', 'Peaty', 'Chalky', 'Gravelly', 'Laterite'];
const irrigationMethodOptions = ['Drip', 'Sprinkler', 'Flood', 'Furrow', 'Center Pivot', 'Sub-irrigation', 'Manual'];
const waterSourceOptions = ['Well', 'River', 'Canal', 'Reservoir', 'Rainwater Harvesting', 'Municipal Supply', 'Pond'];
const fieldSizeUnitOptions = ['Acres', 'Hectares', 'Square Meters', 'Square Feet'];

export function CropInfoForm({
  isOpen,
  onOpenChange,
  onSave,
  initialData,
  isInitialSetup,
}: CropInfoFormProps) {
  const { t } = useI18n();
  const firestore = useFirestore();
  const { user } = useUser();
  const { selectedDevice } = useAppContext();

  const getDefaultValues = () => {
    if (initialData) {
      const [value, unit] = initialData.fieldSize.split(' ');
      return {
        ...initialData,
        fieldSizeValue: value || '',
        fieldSizeUnit: unit || 'Acres',
      };
    }
    return {
      cropType: '',
      cropStage: '',
      fieldSizeValue: '',
      fieldSizeUnit: 'Acres',
      soilType: '',
      irrigationMethod: '',
      waterSource: '',
    };
  };

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });
  
  useEffect(() => {
    form.reset(getDefaultValues());
  }, [initialData, form]);

  function onSubmit(values: FormSchemaType) {
    if (!user || !selectedDevice) return;
    
    const cropInfo: Omit<CropInfo, 'id' | 'deviceId' | 'userId'> = {
      cropType: values.cropType,
      cropStage: values.cropStage,
      fieldSize: `${values.fieldSizeValue} ${values.fieldSizeUnit}`,
      soilType: values.soilType,
      irrigationMethod: values.irrigationMethod,
      waterSource: values.waterSource,
    };
    
    const docRef = doc(firestore, 'cropInfo', `${user.uid}_${selectedDevice.id}`);
    setDocumentNonBlocking(docRef, { ...cropInfo, deviceId: selectedDevice.id, userId: user.uid }, { merge: true });

    onSave(cropInfo);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{isInitialSetup ? t('ai_tasks.initial_setup_title') : t('ai_tasks.edit_info')}</DialogTitle>
              <DialogDescription>
                {isInitialSetup ? t('ai_tasks.initial_setup_desc') : t('ai_tasks.edit_desc')}
              </DialogDescription>
            </DialogHeader>

            <FormField
              control={form.control}
              name="cropType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ai_tasks.crop_type')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('ai_tasks.crop_type_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cropTypeOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cropStage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ai_tasks.crop_stage')}</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('ai_tasks.crop_stage_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cropStageOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-2 items-end">
              <FormField
                control={form.control}
                name="fieldSizeValue"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>{t('ai_tasks.field_size')}</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder={t('ai_tasks.field_size_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="fieldSizeUnit"
                render={({ field }) => (
                  <FormItem>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('ai_tasks.field_unit_placeholder')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fieldSizeUnitOptions.map((option) => (
                          <SelectItem key={option} value={option}>{option}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="soilType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ai_tasks.soil_type')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('ai_tasks.soil_type_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {soilTypeOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="irrigationMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ai_tasks.irrigation')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('ai_tasks.irrigation_method_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {irrigationMethodOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="waterSource"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ai_tasks.water_source')}</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('ai_tasks.water_source_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {waterSourceOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
