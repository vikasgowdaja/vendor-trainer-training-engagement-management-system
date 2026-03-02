import { Card } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h3 className="text-lg font-semibold">Phase Split Insights</h3>
        <p className="mt-2 text-sm text-gray-600">Detect split patterns and training disruption timelines.</p>
      </Card>
      <Card>
        <h3 className="text-lg font-semibold">Revenue Forecast</h3>
        <p className="mt-2 text-sm text-gray-600">View expected billing and trainer payout trend snapshots.</p>
      </Card>
    </div>
  );
}