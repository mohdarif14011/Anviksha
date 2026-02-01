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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { useEffect } from 'react';

const formSchema = z.object({
  location: z.string().min(1, 'Location is required.'),
});

interface EditLocationFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (location: string) => void;
  initialLocation: string;
}

export function EditLocationForm({
  isOpen,
  onOpenChange,
  onSave,
  initialLocation,
}: EditLocationFormProps) {
  const { t } = useI18n();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: initialLocation,
    },
  });
  
  useEffect(() => {
    if(isOpen) {
      form.reset({ location: initialLocation });
    }
  }, [isOpen, initialLocation, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    onSave(values.location);
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{t('dashboard.edit_location_title')}</DialogTitle>
              <DialogDescription>
                {t('dashboard.edit_location_desc')}
              </DialogDescription>
            </DialogHeader>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('dashboard.location_label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('dashboard.location_placeholder')} {...field} />
                  </FormControl>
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
