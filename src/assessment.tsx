import { Link } from "react-router-dom";
import { barriers, questions, example, focus, sectors } from "./content";
import { Button, values } from "./ui";
import type { Props } from "./service";
export default function Assessment({
  db,
  u,
  send,
  page,
}: Props & { page: string }) {
  const lens = focus[sectors.indexOf(u.field)];
  const items = questions.map((q, i) =>
    i === 1 ? [lens[4] + " What should the team do?", lens[6], lens[5]] : q,
  );
  const history = db.attempts.filter((t) => t.owner === u.id),
    last = history[0],
    stage =
      last?.stage === "Baseline" && last.version === db.version
        ? "Post"
        : "Baseline";
  const wait = stage === "Post" && last.seconds >= u.seconds;
  return (
    <div className="stack">
      <h1>{page === "results" ? "Assessment results" : "Assessments"}</h1>
      {page === "results" || wait ? (
        <article>
          {wait ? (
            <Link to="/library">
              Complete a lesson before your post-exposure assessment →
            </Link>
          ) : (
            <Link to="/assessments">
              Start {stage.toLowerCase()} assessment →
            </Link>
          )}
        </article>
      ) : (
        <article>
          <h2>
            {stage === "Post" ? "Post-exposure" : "Baseline"} assessment ·{" "}
            {u.field}
          </h2>
          <p>
            Version {db.version} · Provisional rubric. Confidence is scored
            separately.
          </p>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const v = values(e.currentTarget),
                answers = items.map((_, i) => +v[i]),
                score = answers.reduce(
                  (n, x, i) =>
                    n +
                    (x === i % 2
                      ? i === 1
                        ? db.weight
                        : (100 - db.weight) / 3
                      : 0),
                  0,
                );
              send(
                "attempt",
                {
                  stage,
                  score: Math.round(score),
                  answers,
                  field: u.field,
                  confidence: +v.confidence,
                  perception: +v.perception,
                  barrier: v.barrier,
                  seconds: u.seconds,
                  date: new Date().toISOString(),
                  version: db.version,
                },
                "/results",
              );
            }}
          >
            {items.map(([q, ...opts], i) => (
              <fieldset key={q}>
                <legend>
                  {i + 1}. {i === 1 && example(2, u.field)[0] + " "}
                  {q}
                </legend>
                {opts.map((o, j) => (
                  <label key={o}>
                    <input required type="radio" name={String(i)} value={j} />{" "}
                    {o}
                  </label>
                ))}
              </fieldset>
            ))}
            {["confidence", "perception", "barrier"].map((x, i) => (
              <label key={x}>
                {
                  [
                    "How confident are you explaining AI? (1 low – 5 high)",
                    "How useful could AI be in your work? (1 low – 5 high)",
                    "Main barrier",
                  ][i]
                }
                <select required name={x} defaultValue="">
                  <option value="">Choose…</option>
                  {(i === 2 ? barriers : [1, 2, 3, 4, 5]).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            <Button>Complete assessment</Button>
          </form>
        </article>
      )}
      <h2>Assessment history</h2>
      {!last && "No attempts yet."}
      {history.map((t) => (
        <article key={t.id}>
          <h3>
            {t.stage} · v{t.version} · {t.date.slice(0, 10)}
          </h3>
          <p>
            Comprehension {t.score}% · Knowledge gap {100 - t.score}/100 ·
            Confidence {t.confidence}/5 · Total exposure {t.seconds}s
          </p>
          {t.answers.map(
            (a, i) =>
              a !== i % 2 && (
                <p key={i}>
                  Review · {items[i][0]} {items[i][1 + (i % 2)]}
                </p>
              ),
          )}
        </article>
      ))}
    </div>
  );
}
