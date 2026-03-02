export const buildInvoiceHtml = (payload: {
  invoiceNumber: string;
  trainingTitle: string;
  vendorName: string;
  workedDays: number;
  baseAmount: number;
  expenseAmount: number;
  taxPercent: number;
  tdsPercent: number;
  grossAmount: number;
  tdsAmount: number;
  netAmount: number;
}) => {
  return `
  <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #1f2937; }
        h1 { color: #0369a1; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        td, th { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
        th { background: #f3f4f6; }
      </style>
    </head>
    <body>
      <h1>Invoice ${payload.invoiceNumber}</h1>
      <p><strong>Training:</strong> ${payload.trainingTitle}</p>
      <p><strong>Vendor:</strong> ${payload.vendorName}</p>
      <table>
        <tr><th>Worked Days</th><td>${payload.workedDays}</td></tr>
        <tr><th>Base Amount</th><td>${payload.baseAmount.toFixed(2)}</td></tr>
        <tr><th>Expenses</th><td>${payload.expenseAmount.toFixed(2)}</td></tr>
        <tr><th>Tax (${payload.taxPercent}%)</th><td>${(payload.grossAmount - payload.baseAmount - payload.expenseAmount).toFixed(2)}</td></tr>
        <tr><th>TDS (${payload.tdsPercent}%)</th><td>${payload.tdsAmount.toFixed(2)}</td></tr>
        <tr><th>Net Payable</th><td><strong>${payload.netAmount.toFixed(2)}</strong></td></tr>
      </table>
    </body>
  </html>
  `;
};