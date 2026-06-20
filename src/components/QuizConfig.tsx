import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, QuizMode } from "../api/client";

const MODES: { value: QuizMode; label: string; description: string }[] = [
  {
    value: "normal",
    label: "Normal",
    description: "Answer all questions, then see your score at the end. You can skip questions and come back.",
  },
  {
    value: "strict",
    label: "Strict",
    description: "You must select the correct answer before moving on. No skipping.",
  },
];

export default function QuizConfig() {
  const navigate = useNavigate();
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(20);
  const [mode, setMode] = useState<QuizMode>("normal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCount().then((r) => {
      setTotal(r.count);
      setCount(Math.min(20, r.count));
    });
  }, []);

  async function start() {
    setLoading(true);
    setError("");
    try {
      const data = await api.generateTest(count);
      navigate("/quiz", { state: { questions: data.questions, mode } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate test.");
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1>Configure Test</h1>
        <p>{total} questions available.</p>

        <div className="mt3">
          <label style={{ fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>
            Number of questions
          </label>
          <div className="flex-row">
            <input
              type="range"
              min={1}
              max={total || 1}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <input
              type="number"
              min={1}
              max={total}
              value={count}
              onChange={(e) => {
                const v = Math.max(1, Math.min(total, Number(e.target.value)));
                setCount(v);
              }}
            />
          </div>
        </div>

        <div className="mt3">
          <label style={{ fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>
            Mode
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {MODES.map((m) => (
              <label
                key={m.value}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  border: `2px solid ${mode === m.value ? "#2b6cb0" : "#e2e8f0"}`,
                  borderRadius: 8,
                  cursor: "pointer",
                  background: mode === m.value ? "#ebf8ff" : "#fff",
                  transition: "border-color 0.15s, background 0.15s",
                }}
              >
                <input
                  type="radio"
                  name="mode"
                  value={m.value}
                  checked={mode === m.value}
                  onChange={() => setMode(m.value)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  <strong>{m.label}</strong>
                  <br />
                  <span className="text-muted" style={{ fontSize: "0.88rem" }}>{m.description}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div className="flex-row mt3">
          <button className="btn-secondary" onClick={() => navigate("/")}>Back</button>
          <button className="btn-primary" disabled={loading || total === 0} onClick={start}>
            {loading ? "Generating…" : `Start ${count}-Question Test`}
          </button>
        </div>
      </div>
    </div>
  );
}
