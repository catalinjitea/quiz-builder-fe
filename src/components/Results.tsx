import { useLocation, useNavigate } from "react-router-dom";
import { SubmitResponse, QuizMode } from "../api/client";

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const result: SubmitResponse | undefined = location.state?.result;
  const mode: QuizMode = location.state?.mode ?? "normal";

  if (!result) {
    return (
      <div className="page">
        <div className="card">
          <p>No results found. <a href="/">Go back home</a>.</p>
        </div>
      </div>
    );
  }

  const { total, correct, score_percent, results } = result;

  return (
    <div className="page">
      <div className="card" style={{ textAlign: "center" }}>
        <h1>{mode === "strict" ? "Practice Complete" : "Test Complete"}</h1>
        <span className="score-badge">{score_percent}%</span>
        <p>{correct} / {total} correct</p>
        <div className="flex-row mt3" style={{ justifyContent: "center" }}>
          <button className="btn-secondary" onClick={() => navigate("/history")}>View History</button>
          <button className="btn-primary" onClick={() => navigate("/config")}>Take Another Test</button>
        </div>
      </div>

      <h2 style={{ marginBottom: "0.75rem" }}>Question Breakdown</h2>
      {results.map((r, i) => (
        <div key={r.question_id} className={`result-row ${r.is_correct ? "correct" : "wrong"}`}>
          <p style={{ fontWeight: 600, marginBottom: "0.4rem" }}>
            {i + 1}. {r.question_text}
          </p>
          {r.is_correct ? (
            <p className="text-success">
              ✓ You answered: <strong>{r.selected_option}. {r.selected_text}</strong>
            </p>
          ) : (
            <>
              {r.selected_option ? (
                <p className="text-danger">
                  ✗ Your answer: <strong>{r.selected_option}. {r.selected_text || "(skipped)"}</strong>
                </p>
              ) : (
                <p className="text-danger">✗ Skipped</p>
              )}
              <p className="text-success">
                ✓ Correct: <strong>{r.correct_option}. {r.correct_text}</strong>
              </p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
