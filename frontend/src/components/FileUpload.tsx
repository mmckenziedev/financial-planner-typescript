import { useState, useRef, useEffect } from 'react';
import { uploadStatement, getSampleFiles } from '../api/budgetApi';
import type { SampleFile } from '../types/budget';

interface FileUploadProps {
  userName: string;
  onUploadComplete: () => void;
}

export default function FileUpload({
  userName,
  onUploadComplete,
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [samples, setSamples] = useState<SampleFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getSampleFiles()
      .then(setSamples)
      .catch(() => {});
  }, []);

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);
    setError(null);

    try {
      const result = await uploadStatement(userName, file);
      setMessage(
        `Imported ${result.importedCount} transactions from ${file.name}`,
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      onUploadComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Group samples by category
  const samplesByCategory: Record<string, SampleFile[]> = {};
  for (const s of samples) {
    if (!samplesByCategory[s.category]) samplesByCategory[s.category] = [];
    samplesByCategory[s.category].push(s);
  }

  return (
    <div className="file-upload">
      <div className="file-upload-row">
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          disabled={uploading}
        />
        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? 'Uploading…' : 'Upload CSV'}
        </button>
      </div>
      {message && <p className="upload-success">{message}</p>}
      {error && <p className="upload-error">{error}</p>}

      {samples.length > 0 && (
        <div className="sample-downloads">
          <p className="sample-downloads-label">
            Need a sample CSV? Download one:
          </p>
          <div className="sample-downloads-list">
            {Object.entries(samplesByCategory).map(([category, files]) => (
              <details key={category}>
                <summary>
                  {category} ({files.length} files)
                </summary>
                <ul>
                  {files.map(f => (
                    <li key={f.downloadUrl}>
                      <a href={f.downloadUrl} download>
                        {f.filename}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
