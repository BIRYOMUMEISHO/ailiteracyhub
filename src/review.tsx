import { useState } from "react";
import { Link } from "react-router-dom";
import { criteria, lessons } from "./content";
import { canReview, type Props } from "./service";
import { Button, Heading, Select, values } from "./ui";
export default function Review({
  u,
  db,
  id,
  send,
  page,
}: Props & { page: string }) {
  const review = page === "review",
    params = new URLSearchParams(location.search);
  const [q, Q] = useState(""),
    [status, S] = useState("All statuses"),
    [sort, B] = useState("Newest"),
    [field, F] = useState("All fields");
  const list = db.subs.filter((s) =>
    review ? canReview(u, s) : s.author === u.id,
  );
  const s = list.find((s) => s.id === id),
    editable = !s || ["Draft", "Revision Requested"].includes(s.status);
  if ((review && !u.verified) || (id && !s)) return <h2>Access restricted</h2>;
  if (page === "submit" && editable)
    return (
      <>
        <h1>Submit a perspective</h1>
        <p>
          Use fictional examples only. A verified professional will review your
          submission.
        </p>
        <article>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget,
                v = values(f),
                draft =
                  (
                    (e.nativeEvent as SubmitEvent)
                      .submitter as HTMLButtonElement
                  ).value === "draft";
              send(
                "submit",
                {
                  ...v,
                  concept: +v.concept,
                  id: s?.id,
                  status: draft ? "Draft" : "Submitted",
                },
                "/submissions",
                draft ? "Draft saved" : "Submitted for review",
              );
            }}
          >
            <div className="split">
              <label>
                Concept
                <select
                  name="concept"
                  defaultValue={s?.concept ?? params.get("concept") ?? 0}
                >
                  {lessons.map(([n], k) => (
                    <option key={n} value={k}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Professional field
                <select
                  name="field"
                  defaultValue={s?.field || params.get("field") || u.field}
                >
                  {db.fields.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            {(
              [
                "title",
                "explanation",
                "example",
                "limits",
                "references",
                "notes",
              ] as const
            ).map((key, k) => (
              <label key={key}>
                {
                  [
                    "Submission title",
                    "Proposed explanation",
                    "Practical example",
                    "Limitations and ethics",
                    "Supporting references",
                    "Additional notes (private)",
                  ][k]
                }
                <textarea
                  name={key}
                  required={k !== 5}
                  maxLength={k ? 3000 : 160}
                  defaultValue={s?.[key]}
                />
              </label>
            ))}
            <label>
              <input type="checkbox" name="publish" required /> I agree to
              public attribution and publication after approval.
            </label>
            <div className="line">
              <Button>Submit for review</Button>
              <Button variant="outline" formNoValidate value="draft">
                Save draft
              </Button>
            </div>
          </form>
        </article>
      </>
    );
  if (s)
    return (
      <>
        <Link to={"/" + page}>← Back to list</Link>
        <h1>{s.title || "Untitled draft"}</h1>
        <p>
          {s.field} · {db.people.find((x) => x.id === s.author)?.name} ·{" "}
          {s.status}
        </p>
        <div className="split">
          <article>
            <h2>{lessons[s.concept][0]}</h2>
            <p>{lessons[s.concept][1]}</p>
          </article>
          <article>
            <h2>Proposed explanation</h2>
            <p>{s.explanation}</p>
            <h3>Example</h3>
            <p>{s.example}</p>
            <h3>Limitations</h3>
            <p>{s.limits}</p>
            <h3>References</h3>
            <p>{s.references}</p>
            {s.notes}
          </article>
        </div>
        <section>
          <article>
            {!review && editable && (
              <Link to={"/submit/" + id}>Edit submission</Link>
            )}
            {s.feedback && <p>Reviewer feedback · {s.feedback}</p>}
            {review && s.status === "Submitted" && (
              <Button
                onClick={() => send("review", { id, status: "Under Review" })}
              >
                Start review
              </Button>
            )}
            {review &&
              s.status === "Under Review" &&
              (s.reviewer !== u.id ? (
                <p>Assigned to another reviewer</p>
              ) : (
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = values(e.currentTarget),
                      checks = criteria.filter((c) => v[c]);
                    if (
                      v.status === "Approved" &&
                      checks.length !== criteria.length
                    )
                      return alert("Check every criterion before approval.");
                    if (
                      v.feedback.trim() &&
                      confirm("Confirm " + v.status + "?")
                    )
                      send(
                        "review",
                        { id, status: v.status, feedback: v.feedback, checks },
                        "/review",
                        "Decision recorded",
                      );
                  }}
                >
                  <h2>Review checklist</h2>
                  {criteria.map((c) => (
                    <label key={c}>
                      <input name={c} type="checkbox" /> {c}
                    </label>
                  ))}
                  <label>
                    Feedback
                    <textarea required name="feedback" />
                  </label>
                  <select aria-label="Decision" name="status">
                    <option>Approved</option>
                    <option>Revision Requested</option>
                    <option>Rejected</option>
                  </select>
                  <Button>Record decision</Button>
                </form>
              ))}
            <details>
              <summary>Version and review history</summary>
              {s.history.map((h, k) => (
                <p key={k}>{h}</p>
              ))}
            </details>
          </article>
        </section>
      </>
    );
  const results = list.filter(
    (s) =>
      (s.title + " " + lessons[s.concept][0])
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (status === "All statuses" || status === s.status) &&
      (field === "All fields" || s.field === field),
  );
  if (sort === "Title") results.sort((a, b) => a.title.localeCompare(b.title));
  return (
    <>
      <div className="row">
        <h1>{review ? "Contributor review queue" : "My submissions"}</h1>
        {!review && (
          <Link className="primary" to="/submit">
            + New submission
          </Link>
        )}
      </div>
      <p>
        {review
          ? u.verified + " · Verified contributor"
          : "Track feedback and revisions."}
      </p>
      <div className="cards">
        {["Submitted", "Under Review", "Published"].map((x) => (
          <article key={x}>
            <small>{x}</small>
            <h1>{list.filter((s) => s.status === x).length}</h1>
          </article>
        ))}
      </div>
      <section>
        <Heading title={review ? "Review workspace" : "Submission history"} />
        <div className="line">
          <input
            aria-label="Search submissions"
            placeholder="Search submissions…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <Select
            label="Status"
            items={[
              "All statuses",
              "Submitted",
              "Under Review",
              "Revision Requested",
              "Published",
              "Rejected",
              ...(review ? [] : ["Draft"]),
            ]}
            value={status}
            onChange={S}
          />
          <Select
            label="Field"
            items={["All fields", ...(review ? [u.verified!] : db.fields)]}
            value={field}
            onChange={F}
          />
          <Select
            label="Sort"
            value={sort}
            onChange={B}
            items={["Newest", "Title"]}
          />
        </div>
        <article>
          {results.map((s) => (
            <div key={s.id} className="entry row">
              <div>
                <Link to={"/" + page + "/" + s.id}>
                  {s.title || "Untitled draft"}
                </Link>
                <small>
                  {lessons[s.concept][0]} · {s.field} ·{" "}
                  {db.people.find((x) => x.id === s.author)?.name}
                </small>
              </div>
              <span className="badge">{s.status}</span>
            </div>
          ))}
          {!results.length && "No matching submissions."}
        </article>
      </section>
    </>
  );
}
