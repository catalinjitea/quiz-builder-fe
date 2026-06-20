import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";

export default function Home() {
  const navigate = useNavigate();
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCount()
      .then((r) => setCount(r.count))
      .catch(() => setError("Could not reach the backend. Make sure it is running on port 8000."));
  }, []);

  return (
    <div className="page">
      <div className="card">
        <h1>Quiz Builder</h1>
        <p>Upload a CSV of multiple-choice questions, generate a random practice test, and track your scores.</p>

        {error && <div className="error-box">{error}</div>}

        {count !== null && (
          <p className="mt2">
            <strong>{count}</strong> question{count !== 1 ? "s" : ""} currently loaded.
          </p>
        )}

        <div className="flex-row mt3">
          <button className="btn-secondary" onClick={() => navigate("/upload")}>
            Upload CSV
          </button>
          <button
            className="btn-primary"
            disabled={!count}
            onClick={() => navigate("/config")}
          >
            Start Practice Test
          </button>
        </div>
      </div>

      <div className="card">
        <h2>CSV Format</h2>
        <p>Your CSV file must have these columns:</p>
        <pre style={{ background: "#f7fafc", borderRadius: 6, padding: "0.75rem", marginTop: "0.75rem", fontSize: "0.85rem", overflowX: "auto" }}>
{`question,option_a,option_b,option_c,option_d,option_e,correct_answer
"What is 2+2?","1","2","3","4","5","D"
"Capital of France?","Berlin","Paris","Rome","Madrid","Vienna","B"
"Is sky blue?","Yes","No","","","","A"`}
        </pre>
        <p className="text-muted mt1">correct_answer must be A–E. option_e is optional — leave it empty for 4-option questions.</p>
      </div>
    </div>
  );
}
