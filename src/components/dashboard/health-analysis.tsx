'use client';

import { useState } from 'react';
import { analyzePlantHealth, type AnalyzePlantHealthOutput } from '@/ai/flows/analyze-plant-health';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { mockSensorData } from '@/lib/mock-data';
import { Loader2, Leaf, Sparkles } from 'lucide-react';

export function HealthAnalysis() {
  const [analysis, setAnalysis] = useState<AnalyzePlantHealthOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzePlantHealth(mockSensorData);
      setAnalysis(result);
    } catch (e) {
      setError('Failed to analyze plant health. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>AI Health Analysis</CardTitle>
            <CardDescription>Get AI-powered insights into your plant's health.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Analyzing sensor data...</p>
          </div>
        )}
        {error && <p className="text-center text-destructive">{error}</p>}
        {analysis && (
          <div className="space-y-4">
            <div className="rounded-lg bg-secondary p-4">
              <h3 className="mb-2 flex items-center font-semibold">
                <Leaf className="mr-2 h-5 w-5 text-primary" />
                Overall Health: {analysis.overallHealth}
              </h3>
            </div>
            <div className="rounded-lg bg-secondary p-4">
              <h3 className="mb-2 flex items-center font-semibold">
                <Sparkles className="mr-2 h-5 w-5 text-accent" />
                Suggested Actions
              </h3>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {analysis.suggestedActions}
              </p>
            </div>
          </div>
        )}
        {!isLoading && !analysis && !error && (
          <div className="py-8 text-center text-muted-foreground">
            <p>Click "Analyze Now" to get a report from our AI assistant.</p>
          </div>
        )}
        <Button onClick={handleAnalysis} disabled={isLoading} className="w-full mt-4">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          AI Recommendation
        </Button>
      </CardContent>
    </Card>
  );
}
