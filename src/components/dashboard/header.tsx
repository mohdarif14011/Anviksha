'use client';

import { useState, useEffect } from 'react';

export function DashboardHeader() {
  return (
    <header className="mb-6">
      <div className="flex flex-col items-start">
        <h1 className="mb-1 font-headline text-2xl font-bold text-foreground">
          Verdant Vista
        </h1>
      </div>
    </header>
  );
}
