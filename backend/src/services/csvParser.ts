export interface ParsedTransaction {
  date: string | null;
  description: string;
  amount: number;
  category: string;
}

function splitFields(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i += 2;
          continue;
        } else {
          inQuotes = false;
          i++;
          continue;
        }
      } else {
        current += ch;
        i++;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
        i++;
      } else if (ch === delimiter) {
        fields.push(current.trim());
        current = '';
        i++;
      } else {
        current += ch;
        i++;
      }
    }
  }

  fields.push(current.trim());
  return fields;
}

function normalizeDate(value: string): string | null {
  if (!value || !value.trim()) return null;

  const trimmed = value.trim();

  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const usMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    const [, m, d, y] = usMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const usShortYear = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  if (usShortYear) {
    const [, m, d, yy] = usShortYear;
    const year = parseInt(yy, 10) >= 50 ? `19${yy}` : `20${yy}`;
    return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return null;
}

export function parseTransactions(csvContent: string): ParsedTransaction[] {
  const lines = csvContent.split(/\r?\n/);

  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim()) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) return [];

  const headerLine = lines[headerIndex];
  const delimiter = headerLine.includes('\t') ? '\t' : ',';

  const headers = splitFields(headerLine, delimiter).map(h => h.toLowerCase());

  const descIdx = headers.findIndex(h => h === 'description' || h === 'desc');
  const amountIdx = headers.findIndex(
    h => h === 'amount' || h === 'amt' || h === 'value',
  );
  const categoryIdx = headers.findIndex(h => h === 'category');
  const dateIdx = headers.findIndex(
    h => h === 'date' || h === 'transactiondate' || h === 'posteddate',
  );

  if (descIdx === -1 || amountIdx === -1 || categoryIdx === -1) {
    return [];
  }

  const dataLines = lines.slice(headerIndex + 1);
  const results: ParsedTransaction[] = [];

  let rowNumber = 1;
  for (const line of dataLines) {
    if (!line.trim()) continue;

    if (rowNumber++ <= 1) {
      continue;
    }

    const fields = splitFields(line, delimiter);

    const description = descIdx < fields.length ? fields[descIdx] : '';
    const amountStr = amountIdx < fields.length ? fields[amountIdx] : '0';
    const category = categoryIdx < fields.length ? fields[categoryIdx] : '';
    const dateStr =
      dateIdx >= 0 && dateIdx < fields.length ? fields[dateIdx] : '';

    const amount = parseFloat(amountStr) || 0;
    const date = normalizeDate(dateStr);

    if (description) {
      results.push({ date, description, amount, category });
    }
  }

  return results;
}
