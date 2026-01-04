'use client';

import { useState, useEffect } from 'react';
import { MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function DashboardHeader() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = format(currentTime, 'MMMM d, yyyy');
  const formattedTime = format(currentTime, 'h:mm:ss a');

  return (
    <header className="mb-8">
      <div className="flex flex-col items-start justify-between sm:flex-row sm:items-center">
        <h1 className="mb-2 font-headline text-3xl font-bold text-foreground sm:mb-0">
          Verdant Vista
        </h1>
        <div className="flex flex-col space-y-2 text-sm text-muted-foreground sm:flex-row sm:space-x-6 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4" />
            <span>Greenhouse 1, Oakland, CA</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>
              {formattedDate} | {formattedTime}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
