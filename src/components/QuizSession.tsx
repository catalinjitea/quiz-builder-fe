import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, ShuffledQuestion, AnswerItem, QuizMode } from "../api/client";

export default function QuizSession() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialQuestions: ShuffledQuestion[] = location.state?.questions ?? [];
  const mode: QuizMode = location.state?.mode ?? "normal";

  const [queue, setQueue] = useState<ShuffledQuestion[]>([...initialQuestions]);
  const [selected, setSelected] = useState<string | null>(null);
  const [triedWrong, setTriedWrong] = useState<Set<string>>(new Set());
  const [answers, setAnswers] = useState<AnswerItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (initialQuestions.length === 0) {
    return (
      <div className="page">
        <div className="card">
          <p>No questions found. <a href="/">Go back home</a>.</p>
        </div>
      </div>
    );
  }

  const q = queue[0];
  const total = initialQuestions.length;
  const answered = total - queue.length;
  const progress = (answered / total) * 100;
  const skippedAhead = queue.length - 1;
  const isCorrectSelected = selected === q.correct_shuffled_option;

  function selectOption(label: string) {
    if (mode === "strict") {
      if (triedWrong.has(label)) return; // already tried, ignore re-click
      if (label === q.correct_shuffled_option) {
        setSelected(label);
      } else {
        setTriedWrong((prev) => new Set([...prev, label]));
        setSelected(label); // briefly highlight so user sees which they picked
      }
    } else {
      // normal mode: clicking selected option deselects it
      setSelected((prev) => (prev === label ? null : label));
    }
  }

  function skip() {
    setQueue((prev) => [...prev.slice(1), prev[0]]);
    setSelected(null);
  }

  async function next() {
    const answer: AnswerItem = { question_id: q.question_id, selected_option: selected! };
    const newAnswers = [...answers, answer];
    const newQueue = queue.slice(1);

    if (newQueue.length > 0) {
      setAnswers(newAnswers);
      setQueue(newQueue);
      setSelected(null);
      setTriedWrong(new Set());
    } else {
      // Last question: don't clear queue — keep the current question visible
      // while the API call is in flight to avoid rendering queue[0] as undefined.
      setSubmitting(true);
      setError("");
      const shuffledMaps: Record<number, Record<string, string>> = {};
      initialQuestions.forEach((sq) => (shuffledMaps[sq.question_id] = sq.shuffled_map));
      try {
        const result = await api.submitTest(newAnswers, shuffledMaps, mode);
        navigate("/results", { state: { result, mode } });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Submission failed.");
        setSubmitting(false);
      }
    }
  }

  function optionClass(label: string) {
    if (mode === "strict") {
      if (label === selected && isCorrectSelected) return "option-btn correct";
      if (triedWrong.has(label)) return "option-btn wrong";
      if (label === selected) return "option-btn wrong"; // just clicked, not yet in triedWrong
      return "option-btn";
    }
    return `option-btn${selected === label ? " selected" : ""}`;
  }

  const canProceed = mode === "strict" ? isCorrectSelected : selected !== null;
  const canSkip = mode === "normal" && !selected && skippedAhead > 0;

  return (
    <div className="page">
      <div className="card">
        <div className="flex-row" style={{ marginBottom: "0.5rem" }}>
          <span className="text-muted">
            {answered + 1} of {total}
            {skippedAhead > 0 && mode === "normal" && (
              <span> &middot; {skippedAhead} skipped</span>
            )}
          </span>
          {mode === "strict" && (
            <span className="text-muted" style={{ marginLeft: "auto", fontSize: "0.82rem" }}>
              Strict mode
            </span>
          )}
        </div>
        <div className="progress-wrap">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <p style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "1.25rem", lineHeight: 1.5 }}>
          {q.question_text}
        </p>

        {Object.entries(q.options)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([label, text]) => (
            <button
              key={label}
              className={optionClass(label)}
              disabled={mode === "strict" && (triedWrong.has(label) || isCorrectSelected)}
              onClick={() => selectOption(label)}
            >
              <span className="option-label">{label}.</span>
              <span>{text}</span>
            </button>
          ))}

        {mode === "strict" && triedWrong.size > 0 && !isCorrectSelected && (
          <p className="text-danger mt1" style={{ fontSize: "0.9rem" }}>
            Incorrect — try again.
          </p>
        )}

        {error && <div className="error-box">{error}</div>}

        <div className="flex-row mt3">
          {canSkip && (
            <button className="btn-secondary" onClick={skip}>
              Skip for now
            </button>
          )}
          {canProceed && (
            <button className="btn-primary" disabled={submitting} onClick={next}>
              {submitting ? "Submitting…" : queue.length === 1 ? "Finish" : "Next"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
