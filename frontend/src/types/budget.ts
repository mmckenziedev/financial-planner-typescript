export interface BudgetTransaction {
  date: string | null;
  description: string;
  amount: number;
  category: string;
}

export interface UploadResult {
  importedCount: number;
}

export interface SampleFile {
  category: string;
  filename: string;
  downloadUrl: string;
}
