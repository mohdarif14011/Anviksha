'use client';

import type { Device } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Cpu, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface DeviceListProps {
    devices: Device[];
    onEdit: (device: Device) => void;
}

export function DeviceList({ devices, onEdit }: DeviceListProps) {
    if (devices.length === 0) {
        return <p className="text-center text-muted-foreground py-8">No devices found.</p>
    }
    return (
        <div className="space-y-3">
            {devices.map((device) => (
                <Card key={device.id} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {device.type === 'Camera' ? (
                            device.imageUrl ? (
                                <Image 
                                    src={device.imageUrl} 
                                    alt={device.name}
                                    width={40}
                                    height={40}
                                    className="rounded-md object-cover h-10 w-10"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                                    <Camera className="h-6 w-6 text-muted-foreground" />
                                </div>
                            )
                        ) : (
                            <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                                <Cpu className="h-6 w-6 text-muted-foreground" />
                            </div>
                        )}
                        <div>
                            <p className="font-semibold">{device.name}</p>
                            <p className="text-sm text-muted-foreground">{device.location}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className={cn(
                            "h-2 w-2 rounded-full",
                            device.status === 'Online' ? 'bg-green-500' : 'bg-red-500'
                        )} />
                        <span className="text-sm text-muted-foreground">{device.status}</span>
                         <Button variant="ghost" size="icon" onClick={() => onEdit(device)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                    </div>
                </Card>
            ))}
        </div>
    );
}
