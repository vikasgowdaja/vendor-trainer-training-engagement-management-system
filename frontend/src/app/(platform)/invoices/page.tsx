import { Card } from "@/components/ui/card";

export default function InvoicesPage() {
  return (
    <Card>
      <h3 className="text-lg font-semibold">Invoices</h3>
      <p className="mt-2 text-sm text-gray-600">Generate, review, and download invoices with tax/TDS calculations.</p>
    </Card>
  );
}