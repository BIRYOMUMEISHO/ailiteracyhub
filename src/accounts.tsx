import {
  Leaf,
  HeartPulse,
  Pickaxe,
  GraduationCap,
  HandHeart,
  BrainCircuit,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, type Props } from "./service";
import { Button, Logo, Avatar, values } from "./ui";
import { lessons, sectors, demoUsers, demoReviewers } from "./content";
const consent =
  "I volunteer to share future assessment results and learning time under a study ID for AI literacy research. I can withdraw in Settings without losing access.";
async function digest(text: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
}
export default function Accounts({
  u,
  db,
  id,
  page,
  send,
}: Props & { page: string }) {
  const signup = page === "register",
    reset = page === "recover";
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(reset && api ? 0 : 8),
  });
  const [role, R] = useState("User"),
    [field, F] = useState(
      db.fields.find(
        (f) => f === new URLSearchParams(location.search).get("field"),
      ) || db.fields[0],
    ),
    [code] = useState(() => crypto.randomUUID().slice(0, 12));
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  if (
    page === "welcome" ||
    (!u && !["login", "register", "recover"].includes(page))
  )
    return (
      <div className="landing">
        <header>
          <Logo />
          <Link to="/login">Log in</Link>
          <Link className="primary" to="/register">
            Get started
          </Link>
        </header>
        <main>
          <article className="hero all">
            <div aria-hidden="true" className="orbit">
              <BrainCircuit />
              {[Leaf, HeartPulse, Pickaxe, GraduationCap, HandHeart].map(
                (I, i) => (
                  <i
                    key={i}
                    className={"tile c" + i}
                    style={{
                      transform:
                        "rotate(" +
                        72 * i +
                        "deg) translateY(-130px) rotate(" +
                        -72 * i +
                        "deg)",
                    }}
                  >
                    <I />
                  </i>
                ),
              )}
            </div>
            <em>AI Literacy Hub for Interdisciplinary Fields</em>
            <h1>
              One AI concept.
              <br />
              Multiple professional perspectives.
              <br />
              Collective intelligence.
            </h1>
            <p>
              Learn how AI applies to your work. Compare examples and share what
              your field sees differently.
            </p>
            <Link className="primary" to={api ? "/register" : "/login"}>
              {api ? "Join the Hub" : "Explore demo accounts"} →
            </Link>
          </article>
          <div className="line">
            {sectors.map((x) => (
              <Link
                className="outlineBtn"
                key={x}
                to={
                  (api ? "/register" : "/login") +
                  "?field=" +
                  encodeURIComponent(x)
                }
              >
                {x}
              </Link>
            ))}
          </div>
          <div className="cards">
            {[
              "Learn in context",
              "Compare perspectives",
              "Contribute expertise",
            ].map((x, i) => (
              <article key={x}>
                <em>0{i + 1}</em>
                <h2>{x}</h2>
                <p>
                  {
                    [
                      "Explore plain-language concepts and test your understanding.",
                      "Compare how five different sectors interpret the same idea.",
                      "Share a practical example for professional review.",
                    ][i]
                  }
                </p>
              </article>
            ))}
          </div>
        </main>
      </div>
    );
  if (!u || signup || reset || page === "login")
    return (
      <div className="auth">
        <Logo />
        <article>
          <h1>
            {signup
              ? "Create account"
              : reset
                ? "Recover access"
                : "Welcome back"}
          </h1>
          {!api && (
            <p>
              Local demo only. Use fictional details and a unique demo password.
            </p>
          )}
          {!signup && !reset && !api && (
            <div className="stack">
              <label>
                Demo profession
                <select value={field} onChange={(e) => F(e.target.value)}>
                  {sectors.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {["User", "Contributor", "Administrator"].map((x, i) => (
                <Button
                  key={x}
                  variant={i ? "outline" : "default"}
                  onClick={() =>
                    send(
                      "demo",
                      i === 2
                        ? "2"
                        : [demoUsers, demoReviewers][i][sectors.indexOf(field)],
                      ["/dashboard", "/review", "/research"][i],
                    )
                  }
                >
                  Demo · {x}
                </Button>
              ))}
              <hr />
            </div>
          )}
          <form
            className="stack"
            onSubmit={handleSubmit(async (v, e) => {
              const f = values(e!.target as HTMLFormElement);
              const payload = {
                ...f,
                ...v,
                password: api ? v.password : await digest(v.email + v.password),
              };
              if (signup)
                Object.assign(payload, {
                  field,
                  consent: !!f.consent,
                  code,
                  application: role === "Contributor" ? f.application : "",
                });
              await send(
                signup ? "register" : reset ? "reset" : "login",
                payload,
                reset && api ? "/login" : "/dashboard",
                reset && api ? "If registered, check your email." : "Welcome",
              );
            })}
          >
            {signup && (
              <>
                <label>
                  Account type
                  <select value={role} onChange={(e) => R(e.target.value)}>
                    <option>User</option>
                    <option>Contributor</option>
                  </select>
                </label>
                <label>
                  Profession
                  <select value={field} onChange={(e) => F(e.target.value)}>
                    {db.fields.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Full name
                  <input required name="name" />
                </label>
                <label>
                  Experience
                  <select name="experience">
                    <option>Under 2 years</option>
                    <option>2–5 years</option>
                    <option>6+ years</option>
                  </select>
                </label>
                <label>
                  Prior AI knowledge
                  <select name="prior">
                    <option>New to AI</option>
                    <option>Some exposure</option>
                    <option>Experienced</option>
                  </select>
                </label>
                {role === "Contributor" && (
                  <label>
                    Verification application · describe your expertise
                    <textarea required name="application" />
                  </label>
                )}
              </>
            )}
            <label>
              Email
              <input type="email" required {...register("email")} />
            </label>
            {reset && api ? (
              <input type="hidden" {...register("password")} value="" />
            ) : (
              <label>
                {reset ? "New password" : "Password"}
                <input type="password" required {...register("password")} />
              </label>
            )}
            {Object.keys(errors).length > 0 && (
              <p role="alert">
                Use a valid email and at least 8 password characters.
              </p>
            )}
            {reset && !api && (
              <label>
                Demo recovery code
                <input required name="code" />
              </label>
            )}
            {signup && !api && <p>Save your recovery code · {code}</p>}
            {signup && sectors.includes(field) && (
              <label>
                <input type="checkbox" name="consent" /> {consent}
              </label>
            )}
            <Button>
              {signup ? "Register" : reset ? "Recover account" : "Log in"}
            </Button>
          </form>
          <div className="row">
            <Link to={signup || reset ? "/login" : "/register"}>
              {signup || reset ? "Log in" : "Register"}
            </Link>
            {!reset && <Link to="/recover">Forgot password?</Link>}
          </div>
        </article>
      </div>
    );
  if (page === "notifications")
    return (
      <>
        <h1>Notifications</h1>
        <article>
          {u.notes.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
          {u.notes.length ? (
            <Button onClick={() => send("read")}>Mark all read</Button>
          ) : (
            "All caught up."
          )}
        </article>
      </>
    );
  if (page === "profile") {
    const x = db.people.find((x) => x.id === id);
    return x ? (
      <article>
        <Avatar person={x} />
        <p>{x.bio || x.role}</p>
        {x.id === u.id ? (
          <Link to="/settings">Edit profile</Link>
        ) : (
          <Button onClick={() => send("following", id)}>
            {u.following.includes(id) ? "Unfollow" : "Follow"}
          </Button>
        )}
        {db.posts
          .filter((p) => p.author === id)
          .map((p) => (
            <p key={p.id}>{p.body}</p>
          ))}
      </article>
    ) : (
      <p>Profile unavailable</p>
    );
  }
  if (page === "settings")
    return (
      <div className="stack">
        <h1>Settings</h1>
        <article>
          <Avatar person={u} />
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              send(
                "profile",
                values(e.currentTarget),
                undefined,
                "Profile saved",
              );
            }}
          >
            <label>
              Public bio
              <textarea name="bio" defaultValue={u.bio} />
            </label>
            {!u.verified && !u.application && (
              <label>
                Apply for contributor verification in {u.field}
                <textarea
                  name="application"
                  placeholder="Describe your experience"
                />
              </label>
            )}
            {u.application && "Verification pending"}
            <Button>Save profile</Button>
          </form>
        </article>
        {sectors.includes(u.field) && (
          <article>
            <h2>Optional research participation</h2>
            <p>{consent}</p>
            <Button onClick={() => send("consent", !u.consent)}>
              {u.consent ? "Withdraw consent" : "Give consent"}
            </Button>
          </article>
        )}
        {!api && (
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("Erase all local Hub demo data?")) {
                localStorage.removeItem("hub-demo-v2");
                location.assign("/");
              }
            }}
          >
            Reset local demo
          </Button>
        )}
      </div>
    );
  if (page !== "admin" || u.role !== "Administrator")
    return <h1>Access restricted</h1>;
  return (
    <div className="stack">
      <h1>Administration</h1>
      <article>
        <h2>Accounts and verification</h2>
        {db.people
          .filter((x) => x.id !== u.id)
          .map((x) => (
            <div key={x.id} className="entry">
              <Avatar person={x} />
              <p>{x.application}</p>
              <div className="line">
                {(x.application || x.verified) && (
                  <Button
                    onClick={() =>
                      send("account", {
                        id: x.id,
                        verified: x.verified ? "" : x.field,
                      })
                    }
                  >
                    {x.verified ? "Revoke verification" : "Verify contributor"}
                  </Button>
                )}
                {x.application && (
                  <Button
                    variant="outline"
                    onClick={() => send("account", { id: x.id, verified: "" })}
                  >
                    Decline
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() =>
                    confirm("Change research access?") &&
                    send("account", { id: x.id, research: !x.research })
                  }
                >
                  {x.research ? "Remove" : "Grant"} research access
                </Button>
                <button
                  onClick={() =>
                    send("account", { id: x.id, blocked: !x.blocked })
                  }
                >
                  {x.blocked ? "Restore" : "Suspend"}
                </button>
              </div>
            </div>
          ))}
      </article>
      <article>
        <h2>Professions</h2>
        <p>{db.fields.join(" · ")}</p>
      </article>
      <article>
        <h2>Reported content</h2>
        {db.posts
          .filter((p) => p.reported)
          .map((p) => (
            <div key={p.id}>
              <p>{p.body}</p>
              <Button onClick={() => send("dismiss", { id: p.id })}>
                Dismiss
              </Button>{" "}
              <button
                onClick={() =>
                  confirm("Remove post?") && send("remove", { id: p.id })
                }
              >
                Remove
              </button>
            </div>
          ))}
      </article>
      <article>
        <h2>Library visibility</h2>
        {lessons.map(([x], i) => (
          <div className="entry row" key={x}>
            {x}
            <button onClick={() => send("visibility", i)}>
              {db.disabled.includes(i) ? "Show" : "Hide"}
            </button>
          </div>
        ))}
      </article>
    </div>
  );
}
