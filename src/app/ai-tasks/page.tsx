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
  const [isInitialSetup, setIsInitialSetup] = useState(false);

  useEffect(() => {
    // In a real app, this would be loaded from localStorage or an API
    // For now, we simulate a first-time user
    const hasSeenForm = localStorage.getItem('hasSeenAiTasksForm');
    if (!hasSeenForm) {
      setIsFormOpen(true);
      setIsInitialSetup(true);
    }
  }, []);

  const handleFormSave = (data: CropInfo) => {
    setCropInfo(data);
    setIsFormOpen(false);
    if(isInitialSetup) {
      localStorage.setItem('hasSeenAiTasksForm', 'true');
      setIsInitialSetup(false);
    }
  };

  const handleFormOpenChange = (open: boolean) => {
    // Allow closing the form even during initial setup
    setIsFormOpen(open);
    if (isInitialSetup && !open) {
      // If the user closes the initial setup form without saving,
      // we still mark it as seen so it doesn't pop up again.
      localStorage.setItem('hasSeenAiTasksForm', 'true');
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
              <p className={!cropInfo ? 'text-muted-foreground' : ''}>
                {cropInfo ? 'Your AI-powered irrigation schedule will be displayed here soon.' : placeholderText}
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
