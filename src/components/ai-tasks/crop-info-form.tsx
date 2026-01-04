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
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { CropInfo } from '@/lib/types';

const formSchema = z.object({
  cropType: z.string().min(1, 'Crop type is required.'),
  cropStage: z.string().min(1, 'Crop stage is required.'),
  fieldSize: z.string().min(1, 'Field size is required.'),
  soilType: z.string().min(1, 'Soil type is required.'),
  irrigationMethod: z.string().min(1, 'Irrigation method is required.'),
  waterSource: z.string().min(1, 'Water source is required.'),
});

interface CropInfoFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: CropInfo) => void;
  initialData: CropInfo | null;
  isInitialSetup: boolean;
}

export function CropInfoForm({
  isOpen,
  onOpenChange,
  onSave,
  initialData,
  isInitialSetup,
}: CropInfoFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      cropType: '',
      cropStage: '',
      fieldSize: '',
      soilType: '',
      irrigationMethod: '',
      waterSource: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onSave(values);
  }

  return (
    <Dialog open={isOpen} onOpenChange={isInitialSetup ? () => {} : onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{isInitialSetup ? 'Initial Setup' : 'Edit Crop & Field Info'}</DialogTitle>
              <DialogDescription>
                {isInitialSetup ? 'Please provide the following details to get started.' : 'Update the details for your crop and field.'}
              </DialogDescription>
            </DialogHeader>

            <FormField
              control={form.control}
              name="cropType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crop Type</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Wheat" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cropStage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crop Stage</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Vegetative" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fieldSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Field Size</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 10 acres" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="soilType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Soil Type</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Loamy" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="irrigationMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Irrigation Method</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Drip" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="waterSource"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Water Source</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Well" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              {!isInitialSetup && <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>}
              <Button type="submit">{isInitialSetup ? 'Proceed' : 'Save Changes'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
