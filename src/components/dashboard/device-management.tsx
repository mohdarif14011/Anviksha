import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockDevices } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { HardDrive, Video, Wifi, WifiOff } from 'lucide-react';

export function DeviceManagement() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Device Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockDevices.map((device) => (
            <div
              key={device.id}
              className="flex items-center justify-between rounded-lg p-2 hover:bg-secondary"
            >
              <div className="flex items-center space-x-4">
                {device.type === 'Camera' && device.imageUrl ? (
                  <div className="h-[60px] w-20 flex-shrink-0">
                    <Image
                      src={device.imageUrl}
                      alt={device.name}
                      width={200}
                      height={150}
                      className="rounded-md object-cover"
                      data-ai-hint="garden plants"
                    />
                  </div>
                ) : (
                  <div className="flex h-[60px] w-20 flex-shrink-0 items-center justify-center rounded-md bg-muted">
                    {device.type === 'Sensor' ? (
                      <HardDrive className="h-6 w-6 text-muted-foreground" />
                    ) : (
                      <Video className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{device.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {device.location} &middot; {device.type}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {device.status === 'Online' ? (
                  <Wifi className="h-4 w-4 text-primary" />
                ) : (
                  <WifiOff className="h-4 w-4 text-destructive" />
                )}
                <span
                  className={cn(
                    'text-sm font-medium',
                    device.status === 'Offline' ? 'text-destructive' : 'text-foreground'
                  )}
                >
                  {device.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
