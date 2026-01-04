'use client';

import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import type { CropInfo } from '@/lib/types';
import { CropInfoForm } from '@/components/ai-tasks/crop-info-form';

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

export default function AiTasksPage() {
  const [cropInfo, setCropInfo] = useState<CropInfo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    // In a real app, this would be loaded from localStorage or an API
    // For now, we simulate a first-time user
    if (!cropInfo) {
      setIsFormOpen(true);
    }
  }, [cropInfo]);

  const handleFormSave = (data: CropInfo) => {
    setCropInfo(data);
    setIsFormOpen(false);
  };

  if (!cropInfo) {
    return (
      <CropInfoForm
        isOpen={isFormOpen}
        onSave={handleFormSave}
        onOpenChange={setIsFormOpen}
        initialData={null}
        isInitialSetup={true}
      />
    );
  }

  return (
    <div className="p-4 space-y-4">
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
              <p>
                Your AI-powered irrigation schedule will be displayed here soon.
              </p>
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
              <p>Your AI-powered fertilizer plan will be displayed here soon.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CropInfoForm
        isOpen={isFormOpen}
        onSave={handleFormSave}
        onOpenChange={setIsFormOpen}
        initialData={cropInfo}
        isInitialSetup={false}
      />
    </div>
  );
}
