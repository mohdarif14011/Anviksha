import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';


export default function DevicesPage() {
  return (
    <>
      <PageHeader title="Devices" />
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>Device Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Device management features will be available here.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
