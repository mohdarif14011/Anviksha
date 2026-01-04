'use client';

import { useState, useEffect } from 'react';
import { MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function DashboardHeader() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime ? format(currentTime, 'MMM d, yyyy') : 'Loading...';
  const formattedTime = currentTime ? format(currentTime, 'h:mm a') : '';

  return (
    <header className="mb-6">
      <div className="flex flex-col items-start">
        <h1 className="mb-1 font-headline text-2xl font-bold text-foreground">
          Verdant Vista
        </h1>
        <div className="flex flex-col space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1.5">
            <MapPin className="h-3 w-3" />
            <span>Greenhouse 1, Oakland, CA</span>
          </div>
          {currentTime && (
            <div className="flex items-center space-x-1.5">
              <Clock className="h-3 w-3" />
              <span>
                {formattedDate} | {formattedTime}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
