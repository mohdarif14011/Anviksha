import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Application settings will be available here.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
