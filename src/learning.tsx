import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Leaf,
  Bookmark,
  Clock3,
  BookOpen,
  CheckCircle2,
  MessagesSquare,
  GraduationCap,
  HeartPulse,
  Pickaxe,
  HandHeart,
} from "lucide-react";
import { example, lessons, sectors, focus } from "./content";
import { Cards, Heading, Select, Avatar, Button } from "./ui";
import type { Props } from "./service";
import Community from "./community";
const chapters = ["Foundations", "Applications", "Responsible use"];
const chapter = (i: number) => (i < 3 ? 0 : i < 5 ? 1 : 2);
export default function Learning(props: Props & { page: string }) {
  const { u, db, send, page, id } = props,
    nav = useNavigate();
  const query = new URLSearchParams(location.search);
  const [field, F] = useState(
      db.fields.find((f) => f === query.get("field")) || u.field,
    ),
    [other, O] = useState(""),
    [q, Q] = useState(query.get("q") || ""),
    [group, G] = useState("All chapters"),
    [answer, A] = useState("");
  const ids = lessons.map((_, i) => i).filter((i) => !db.disabled.includes(i));
  const done = ids.filter((i) => u.done.includes(i)).length,
    percent = Math.round((100 * done) / (ids.length || 1));
  const i =
    page === "learn"
      ? Number(id)
      : (ids.find((i) => !u.done.includes(i)) ?? ids[0]);
  const [start] = useState(Date.now);
  useEffect(() => {
    if (page === "learn" && ids.includes(i)) void send("visit", i);
  }, [i, page]);
  const lens = focus[sectors.indexOf(field)] || focus[0];
  const selector = (
    <Select
      label="Professional perspective"
      items={db.fields}
      value={field}
      onChange={(x) => {
        F(x);
        O("");
      }}
    />
  );
  if (page === "library" || page === "bookmarks")
    return (
      <>
        <h1>{page === "library" ? "Learning library" : "Bookmarks"}</h1>
        <p>AI literacy curriculum · Provisional demo volume</p>
        <p>
          {lens[0]} · {lens[3]}
        </p>
        <div className="line">
          {selector}
          <input
            aria-label="Filter topics"
            placeholder="Find a concept…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <Select
            label="Chapter"
            items={["All chapters", ...chapters]}
            value={group}
            onChange={G}
          />
        </div>
        {chapters.map((c, k) => {
          let items = ids.filter(
            (i) =>
              chapter(i) === k &&
              (page === "library" || u.saved.includes(i)) &&
              lessons[i].join(" ").toLowerCase().includes(q.toLowerCase()),
          );
          return (
            (group === "All chapters" || group === c) && (
              <section key={c}>
                <h2>
                  {k + 1}. {c}
                </h2>
                <Cards field={field} ids={items} {...props} />
              </section>
            )
          );
        })}
      </>
    );
  if (!ids.includes(i)) return <p>Concept unavailable.</p>;
  const [name, def, myth, fact] = lessons[i];
  function perspective(f: string) {
    let [ex, eg, limit] = example(i, f);
    const c = focus[sectors.indexOf(f)] || focus[0];
    return (
      <article key={f}>
        <h2>{f} perspective</h2>
        <p>{ex}</p>
        <h3>Practical example</h3>
        <p>{eg}</p>
        <h3>Limitations and ethics</h3>
        <p>{limit}</p>
        <details>
          <summary>Misconceptions and barriers</summary>
          <h3>{c[1]}</h3>
          <p>{c[2]}</p>
          <p>{c[3]}</p>
        </details>
        {db.subs
          .filter(
            (s) => s.status === "Published" && s.field === f && s.concept === i,
          )
          .map((s) => (
            <section key={s.id}>
              <span className="badge">Contributor reviewed</span>
              <h3>{s.title}</h3>
              <p>{s.explanation}</p>
              <p>{s.example}</p>
              <p>{s.limits}</p>
              <small>
                By {db.people.find((x) => x.id === s.author)?.name} ·{" "}
                {s.references}
              </small>
              <details>
                <summary>Publication history</summary>
                {s.history
                  .filter((x) => x.startsWith("Published"))
                  .map((x) => (
                    <p key={x}>{x}</p>
                  ))}
              </details>
            </section>
          ))}
      </article>
    );
  }
  if (page === "learn")
    return (
      <>
        <Link to="/library">Learning library / {chapters[chapter(i)]}</Link>
        <div className="row">
          <h1>{name}</h1>
          <Button variant="outline" onClick={() => send("saved", i)}>
            <Bookmark />
            {u.saved.includes(i) ? "Saved" : "Bookmark"}
          </Button>
        </div>
        <article className="mint">
          <h2>Universal definition</h2>
          <p>{def}</p>
          <small>Hub editorial demo · v1 · Pending expert review</small>
        </article>
        <section className="line">
          {selector}
          <Select
            label="Compare with"
            items={[
              "Compare perspectives",
              ...db.fields.filter((x) => x !== field),
            ]}
            value={other === field ? "" : other}
            onChange={O}
          />
          <Link
            to={"/submit?concept=" + i + "&field=" + encodeURIComponent(field)}
          >
            + Submit a perspective
          </Link>
        </section>
        <div className="split">
          {perspective(field)}
          {other && other !== field && db.fields.includes(other) ? (
            perspective(other)
          ) : (
            <article>
              <h2>Common misconception</h2>
              <h3>{myth}</h3>
              <p>{fact}</p>
              <h3>References</h3>
              <p>
                Revised research proposal, §§1.10 and 2.4–2.9. Illustrative
                examples adapted for this demo.
              </p>
            </article>
          )}
        </div>
        <section>
          <article>
            <h2>Knowledge check</h2>
            <p>{i % 2 ? fact + " Is this correct?" : myth}</p>
            <div className="line">
              {["Yes", "No"].map((x) => (
                <Button variant="outline" key={x} onClick={() => A(x)}>
                  {x}
                </Button>
              ))}
              {answer &&
                (answer === (i % 2 ? "Yes" : "No")
                  ? "Correct. "
                  : "Try again. ")}
              {answer && fact}
            </div>
            <Button
              disabled={answer !== (i % 2 ? "Yes" : "No")}
              onClick={() =>
                send(
                  "finish",
                  {
                    concept: i,
                    seconds: Math.round((Date.now() - start) / 1000),
                  },
                  "/dashboard",
                  "Concept completed",
                )
              }
            >
              Complete concept
            </Button>
          </article>
        </section>
        <div className="row">
          {ids.map((n) => (
            <Link
              aria-current={n === i ? "step" : undefined}
              key={n}
              to={"/learn/" + n + "?field=" + encodeURIComponent(field)}
            >
              {n + 1}
            </Link>
          ))}
        </div>
        <section>
          <Community {...props} concept={i} />
        </section>
      </>
    );
  const current = "/learn/" + i + "?field=" + encodeURIComponent(field),
    post =
      db.posts.find(
        (p) =>
          !p.parent &&
          db.people.find((x) => x.id === p.author)?.field === field,
      ) || db.posts.find((p) => !p.parent),
    mine = db.attempts.find((a) => a.owner === u.id);
  const Icon =
    [Leaf, HeartPulse, Pickaxe, GraduationCap, HandHeart][
      sectors.indexOf(field)
    ] || BookOpen;
  return (
    <>
      <div className="row intro">
        <div>
          <h1>Welcome back, {u.name.split(" ")[0]}!</h1>
          <p>Continue exploring AI through your professional lens.</p>
        </div>
        <div className="picker">
          <Icon />
          {selector}
        </div>
      </div>
      <div className="dashboard">
        <div>
          <article className={"hero " + ("sector" + sectors.indexOf(field))}>
            <em>
              <BookOpen /> Continue learning
            </em>
            <h1>{lessons[i][0]}</h1>
            <p>
              AI for {field}　·　Concept {i + 1} of {lessons.length}
            </p>
            <Button onClick={() => nav(current)}>
              Resume lesson <ArrowRight />
            </Button>
          </article>
          <section>
            <Heading title="Recommended for you" to="/library" />
            <Cards
              {...props}
              field={field}
              ids={[
                ...ids.filter((n) => !u.done.includes(n)),
                ...ids.filter((n) => u.done.includes(n)),
              ]
                .filter((n) => n !== i)
                .slice(0, 3)}
            />
          </section>
          <section>
            <Heading title="Community activity" to="/community" />
            {post && (
              <article>
                <Avatar person={db.people.find((x) => x.id === post.author)!} />
                <p>{post.body}</p>
                <Link to="/community">
                  <MessagesSquare /> Join discussion
                </Link>
              </article>
            )}
          </section>
          <section>
            <Heading title="Recently viewed" to="/library" />
            <Cards
              {...props}
              ids={u.recent.filter((n) => ids.includes(n)).slice(0, 3)}
            />
          </section>
        </div>
        <div className="stack">
          <article>
            <Heading title="Learning progress" />
            <div className="progress">
              <div
                style={{
                  background:
                    "conic-gradient(#00988b " + percent + "%,#e4efee 0)",
                }}
              >
                <b>{percent}%</b>
              </div>
              <div>
                <h3>
                  {done} of {ids.length}
                </h3>
                <small>Concepts completed</small>
              </div>
            </div>
            <hr />
            <Link to="/assessments">
              <Clock3 />{" "}
              {mine
                ? "Latest score · " + mine.score + "%"
                : "Take baseline assessment"}{" "}
              <ArrowRight />
            </Link>
          </article>
          <article>
            <Heading title="Explore perspectives" />
            {db.fields.slice(0, 5).map((x, k) => {
              const I = [Leaf, HeartPulse, Pickaxe, GraduationCap, HandHeart][
                k
              ];
              return (
                <Link
                  key={x}
                  className="sector"
                  to={"/learn/" + i + "?field=" + encodeURIComponent(x)}
                >
                  <i className={"tile c" + k}>
                    <I />
                  </i>
                  {x}
                  {x === field ? <CheckCircle2 /> : <ArrowRight />}
                </Link>
              );
            })}
          </article>
          <article>
            <h2>{lens[0]}</h2>
            <p>{example(i, field)[0]}</p>
            <Link to={current}>
              See example <ArrowRight />
            </Link>
          </article>
          <article>
            <Heading title="My activity" />
            <p>
              <Link to="/submissions">
                {db.subs.filter((s) => s.author === u.id).length} submissions
              </Link>{" "}
              · <Link to="/bookmarks">{u.saved.length} bookmarks</Link>
            </p>
            <Link to="/notifications">{u.notes.length} notifications</Link>
          </article>
        </div>
      </div>
    </>
  );
}
