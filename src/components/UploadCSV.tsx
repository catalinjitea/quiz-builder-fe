import { useRef, useState, DragEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";

interface PreviewRow {
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e?: string;
  correct_answer: string;
}

function parsePreview(text: string): PreviewRow[] {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, "").toLowerCase());
  return lines.slice(1, 6).map((line) => {
    const vals = line.match(/(".*?"|[^,]+)/g) ?? [];
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h] = (vals[i] ?? "").replace(/^"|"$/g, "").trim()));
    return row as unknown as PreviewRow;
  });
}

export default function UploadCSV() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [over, setOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFile(f: File) {
    setFile(f);
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => setPreview(parsePreview(e.target?.result as string));
    reader.readAsText(f);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  async function upload() {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.uploadCSV(file);
      navigate("/", { state: { imported: res.imported } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1>Upload Questions CSV</h1>
        <p>Uploading a new file replaces all existing questions.</p>

        <div
          className={`drop-zone mt2 ${over ? "over" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {file ? (
            <p><strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)</p>
          ) : (
            <p>Drop a CSV file here or <strong>click to browse</strong></p>
          )}
        </div>

        {error && <div className="error-box">{error}</div>}

        {preview.length > 0 && (
          <>
            <h2 className="mt3">Preview (first {preview.length} rows)</h2>
            <div className="preview-table">
              <table>
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>A</th><th>B</th><th>C</th><th>D</th><th>E</th>
                    <th>Correct</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, i) => (
                    <tr key={i}>
                      <td>{row.question}</td>
                      <td>{row.option_a}</td>
                      <td>{row.option_b}</td>
                      <td>{row.option_c}</td>
                      <td>{row.option_d}</td>
                      <td>{row.option_e ?? ""}</td>
                      <td><strong>{row.correct_answer?.toUpperCase()}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex-row mt3">
          <button className="btn-secondary" onClick={() => navigate("/")}>Cancel</button>
          <button className="btn-primary" disabled={!file || loading} onClick={upload}>
            {loading ? "Uploading…" : "Confirm Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}
