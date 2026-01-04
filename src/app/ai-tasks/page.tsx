import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AiTasksPage() {
  return (
    <div className="p-4">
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
    </div>
  );
}