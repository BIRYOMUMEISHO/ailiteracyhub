import { useState } from "react";
import { ThumbsUp, Flag, MessageCircle } from "lucide-react";
import type { Props, Post } from "./service";
import { Avatar, Select, Button, values } from "./ui";
import { lessons } from "./content";
export default function Community({
  db,
  u,
  send,
  concept,
}: Props & { concept?: number }) {
  const [field, F] = useState("All professions"),
    [topic, T] = useState("All topics"),
    [reply, R] = useState(""),
    [following, S] = useState(false);
  const who = (p: Post) => db.people.find((x) => x.id === p.author)!;
  function form(parent?: string) {
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget,
            v = values(f);
          if (
            v.body.trim() &&
            (await send(
              "post",
              {
                body: v.body,
                parent,
                concept: parent
                  ? db.posts.find((x) => x.id === parent)!.concept
                  : (concept ?? +v.topic),
              },
              undefined,
              "Posted",
            ))
          ) {
            f.reset();
            R("");
            F("All professions");
            T("All topics");
            S(false);
          }
        }}
      >
        <textarea
          name="body"
          aria-label="Message"
          required
          maxLength={2000}
          placeholder={
            parent
              ? "Write a reply…"
              : "Ask a question or share a professional example…"
          }
        />
        <div className="row">
          {!parent && concept === undefined && (
            <select name="topic" aria-label="Discussion topic">
              {lessons.map(([x], i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
          )}
          <Button>{parent ? "Send reply" : "Post discussion"}</Button>
        </div>
      </form>
    );
  }
  function item(p: Post) {
    let x = who(p);
    return (
      <div key={p.id} className={p.parent ? "reply" : ""}>
        <div className="row">
          <Avatar person={x} />
          {u.id !== x.id && (
            <button className="link" onClick={() => send("following", x.id)}>
              {u.following.includes(x.id) ? "Following" : "+ Follow"}
            </button>
          )}
        </div>
        <p>{p.body}</p>
        <div className="line">
          <button
            aria-pressed={p.likes.includes(u.id)}
            onClick={() => send("like", { id: p.id })}
          >
            <ThumbsUp /> Helpful · {p.likes.length}
          </button>
          {!p.parent && (
            <button onClick={() => R(reply === p.id ? "" : p.id)}>
              <MessageCircle /> Reply
            </button>
          )}
          <button
            disabled={p.reported}
            onClick={() =>
              confirm("Report this content for moderation?") &&
              send("report", { id: p.id })
            }
          >
            <Flag />
            {p.reported ? "Reported" : "Report"}
          </button>
        </div>
        {reply === p.id && form(p.id)}
      </div>
    );
  }
  const posts = db.posts.filter(
    (p) =>
      !p.parent &&
      (concept === undefined || concept === p.concept) &&
      (field === "All professions" || who(p).field === field) &&
      (topic === "All topics" || lessons[p.concept][0] === topic) &&
      (!following || u.following.includes(p.author)),
  );
  return (
    <>
      <h1>{concept === undefined ? "Community" : "Discussion"}</h1>
      <p>
        Share ideas across fields. Leave out confidential records and
        identifying details.
      </p>
      <div className="dashboard">
        <div className="stack">
          <article>{form()}</article>
          <div className="line">
            <Select
              label="Filter by profession"
              items={["All professions", ...db.fields]}
              value={field}
              onChange={F}
            />
            {concept === undefined && (
              <Select
                label="Filter by topic"
                items={["All topics", ...lessons.map((x) => x[0])]}
                value={topic}
                onChange={T}
              />
            )}
            <button aria-pressed={following} onClick={() => S(!following)}>
              Following
            </button>
          </div>
          {posts.map((p) => (
            <article key={p.id}>
              <em>{lessons[p.concept][0]}</em>
              {item(p)}
              {db.posts.filter((c) => c.parent === p.id).map(item)}
            </article>
          ))}
          {!posts.length && <p>No discussions yet.</p>}
        </div>
        <article className="stack">
          <h2>Professionals</h2>
          {db.people
            .filter(
              (x) =>
                x.id !== u.id &&
                (field === "All professions" || x.field === field),
            )
            .map((x) => (
              <Avatar key={x.id} person={x} />
            ))}
        </article>
      </div>
    </>
  );
}
