import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, TestResultOut } from "../api/client";

export default function History() {
  const navigate = useNavigate();
  const [results, setResults] = useState<TestResultOut[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getResults()
      .then(setResults)
      .catch(() => setError("Could not load history."));
  }, []);

  return (
    <div className="page">
      <div className="card">
        <h1>Test History</h1>

        {error && <div className="error-box">{error}</div>}

        {results.length === 0 && !error && (
          <p className="text-muted mt2">No tests taken yet.</p>
        )}

        {results.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Mode</th>
                <th>Score</th>
                <th>Correct / Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <>
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{new Date(r.taken_at + "Z").toLocaleString()}</td>
                    <td>{r.mode === "strict" ? "Strict" : "Normal"}</td>
                    <td><strong>{r.score_percent}%</strong></td>
                    <td>{r.correct_count} / {r.total_questions}</td>
                    <td>
                      <button
                        className="btn-secondary"
                        style={{ padding: "0.3rem 0.7rem", fontSize: "0.82rem" }}
                        onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                      >
                        {expanded === r.id ? "Hide" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {expanded === r.id && (
                    <tr key={`detail-${r.id}`}>
                      <td colSpan={6} style={{ padding: 0 }}>
                        <div style={{ padding: "0.75rem 1rem", background: "#f7fafc" }}>
                          {r.details.map((d, i) => (
                            <div
                              key={d.question_id}
                              style={{
                                borderLeft: `3px solid ${d.is_correct ? "#38a169" : "#e53e3e"}`,
                                paddingLeft: "0.75rem",
                                marginBottom: "0.5rem",
                                fontSize: "0.88rem",
                              }}
                            >
                              <strong>{i + 1}. {d.question_text}</strong>
                              {d.is_correct ? (
                                <span className="text-success"> ✓ {d.correct_option}. {d.correct_text}</span>
                              ) : (
                                <span className="text-danger">
                                  {" "}✗ {d.selected_option ? `${d.selected_option}. ${d.selected_text}` : "Skipped"}
                                  {" → "}✓ {d.correct_option}. {d.correct_text}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt3">
          <button className="btn-secondary" onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    </div>
  );
}
