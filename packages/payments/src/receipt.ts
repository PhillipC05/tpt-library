import type { Money } from './index.js';

export type ReceiptItem = {
  description: string;
  amount: Money;
};

export type Receipt = {
  id: string;
  paymentId: string;
  patronName: string;
  items: ReceiptItem[];
  total: Money;
  paymentMethod: string;
  date: string;
  libraryName: string;
  libraryAddress: string;
};

export function generateReceipt(data: Omit<Receipt, 'id'>): Receipt {
  return {
    id: `receipt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    ...data,
  };
}

export function formatReceiptAsText(receipt: Receipt): string {
  const lines: string[] = [
    receipt.libraryName,
    receipt.libraryAddress,
    '',
    '═'.repeat(40),
    'PAYMENT RECEIPT',
    '═'.repeat(40),
    '',
    `Receipt #: ${receipt.id}`,
    `Payment ID: ${receipt.paymentId}`,
    `Date: ${new Date(receipt.date).toLocaleString()}`,
    `Patron: ${receipt.patronName}`,
    `Payment Method: ${receipt.paymentMethod}`,
    '',
    '─'.repeat(40),
    'ITEMS',
    '─'.repeat(40),
  ];

  for (const item of receipt.items) {
    lines.push(`${item.description.padEnd(30)} ${formatMoney(item.amount).padStart(10)}`);
  }

  lines.push(
    '',
    '─'.repeat(40),
    `${'TOTAL'.padEnd(30)} ${formatMoney(receipt.total).padStart(10)}`,
    '─'.repeat(40),
    '',
    'Thank you for your payment!',
  );

  return lines.join('\n');
}

export function formatReceiptAsHtml(receipt: Receipt): string {
  const itemRows = receipt.items
    .map(
      (item) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(item.description)}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatMoney(item.amount)}</td></tr>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Receipt ${escapeHtml(receipt.id)}</title>
</head>
<body style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;max-width:480px;margin:0 auto;padding:20px;background:#f9f9f9;">
<div style="background:#fff;border-radius:8px;padding:24px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
<h1 style="margin:0 0 4px;font-size:18px;color:#333;">${escapeHtml(receipt.libraryName)}</h1>
<p style="margin:0 0 16px;color:#666;font-size:13px;">${escapeHtml(receipt.libraryAddress)}</p>
<hr style="border:none;border-top:2px solid #4a90d9;margin:16px 0;">
<h2 style="margin:0 0 16px;font-size:16px;color:#4a90d9;text-align:center;">PAYMENT RECEIPT</h2>
<table style="width:100%;font-size:13px;color:#555;margin-bottom:16px;">
<tr><td style="padding:4px 0;">Receipt #</td><td style="padding:4px 0;text-align:right;">${escapeHtml(receipt.id)}</td></tr>
<tr><td style="padding:4px 0;">Payment ID</td><td style="padding:4px 0;text-align:right;">${escapeHtml(receipt.paymentId)}</td></tr>
<tr><td style="padding:4px 0;">Date</td><td style="padding:4px 0;text-align:right;">${new Date(receipt.date).toLocaleString()}</td></tr>
<tr><td style="padding:4px 0;">Patron</td><td style="padding:4px 0;text-align:right;">${escapeHtml(receipt.patronName)}</td></tr>
<tr><td style="padding:4px 0;">Payment Method</td><td style="padding:4px 0;text-align:right;">${escapeHtml(receipt.paymentMethod)}</td></tr>
</table>
<table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
<thead><tr><th style="padding:8px;border-bottom:2px solid #4a90d9;text-align:left;">Description</th><th style="padding:8px;border-bottom:2px solid #4a90d9;text-align:right;">Amount</th></tr></thead>
<tbody>
${itemRows}
</tbody>
</table>
<div style="border-top:2px solid #4a90d9;padding-top:12px;font-weight:bold;font-size:15px;text-align:right;">
Total: ${formatMoney(receipt.total)}
</div>
<p style="text-align:center;color:#999;font-size:12px;margin-top:24px;">Thank you for your payment!</p>
</div>
</body>
</html>`;
}

function formatMoney(money: Money): string {
  return `${money.currency} ${money.amount.toFixed(2)}`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
