import {
  criteria,
  sectors,
  example,
  lessons,
  focus,
  demoUsers,
  demoReviewers,
} from "./content";
export const api = import.meta.env.VITE_API_URL || "";
export interface Person {
  id: string;
  name: string;
  role: string;
  field: string;
  research?: boolean;
  verified?: string;
  application?: string;
  blocked?: boolean;
  bio?: string;
  email?: string;
  password?: string;
  consent?: boolean;
  done: number[];
  saved: number[];
  recent: number[];
  following: string[];
  notes: string[];
  seconds: number;
  experience?: string;
  prior?: string;
  code?: string;
}
export interface Submission {
  id: string;
  author: string;
  title: string;
  concept: number;
  field: string;
  explanation: string;
  example: string;
  limits: string;
  references: string;
  notes: string;
  status: string;
  history: string[];
  feedback?: string;
  reviewer?: string;
}
export interface Post {
  id: string;
  author: string;
  concept: number;
  body: string;
  parent?: string;
  likes: string[];
  reported?: boolean;
}
export interface Attempt {
  id: string;
  owner: string;
  field: string;
  stage: string;
  score: number;
  confidence: number;
  barrier: string;
  perception: number;
  seconds: number;
  version: number;
  date: string;
  answers: number[];
  participant?: string;
}
export interface Hub {
  session: string;
  people: Person[];
  participants?: Record<string, number>;
  definitions?: string[];
  fields: string[];
  posts: Post[];
  subs: Submission[];
  attempts: Attempt[];
  version: number;
  weight: number;
  potential: number;
  runs: string[];
  disabled: number[];
  demo: Attempt[];
}
const base = {
  done: [],
  saved: [],
  recent: [],
  following: [],
  notes: ["Welcome to the Hub. Start with your baseline assessment."],
  seconds: 0,
};
export function seed(): Hub {
  const people: Person[] = [
    "Amara Okello",
    "Daniel Kato",
    "Grace Achieng",
    "Sarah Namuli",
    "Peter Mensah",
    "Lydia Atieno",
  ].map((name, i) => ({
    ...base,
    name,
    id: String(i),
    field: sectors[[0, 0, 1, 3, 2, 4][i]],
    role: i === 2 ? "Administrator" : i === 1 ? "Contributor" : "User",
  }));
  Object.assign(people[0], {
    done: [0, 1],
    recent: [2, 1],
    saved: [4],
    bio: "Agricultural extension officer interested in crop health.",
  });
  people[1].verified = sectors[0];
  people[2].research = true;
  for (const [k, name] of [
    "Faith Njeri",
    "James Obote",
    "Amina Ali",
    "Joseph Ouma",
    "Esther Nakato",
  ].entries()) {
    const field = sectors[Math.max(1, k)];
    people.push({
      ...base,
      name,
      id: String(k + 6),
      field,
      role: k ? "Contributor" : "User",
      verified: k ? field : undefined,
    });
  }
  for (const pid of demoUsers)
    Object.assign(people[+pid], { done: [0, 1], recent: [2, 1], saved: [4] });
  const posts = [
    "How can we check whether a crop disease model works across different regions? I’d start with photos from farms outside the training set.",
    "Can predictive analytics help teachers plan extra practice without labelling learners?",
    "What happens when a sensor is replaced? Our maintenance team would want to check the model again.",
    "How can we include communities that rarely use digital services in a needs assessment?",
  ].map((body, i) => ({
    body,
    author: ["1", "3", "4", "5"][i],
    id: String(i),
    likes: ["5", "2"],
    concept: [2, 4, 1, 5][i],
  }));
  const subs = [2, 3, 4, 5].map((concept, i) => {
    const [explanation, eg, limits] = example(concept, sectors[0]);
    return {
      id: String(i),
      author: i ? "3" : "0",
      title: [
        "Identifying disease in cassava leaves",
        "Recognising changes in leaf colour",
        "Estimating seasonal demand for field visits",
        "Accounting for small farms in training data",
      ][i],
      field: sectors[0],
      concept,
      explanation,
      example: eg,
      limits,
      references: "Revised proposal §2.4, references 10–12",
      notes: "",
      status: i === 3 ? "Revision Requested" : "Submitted",
      history: ["v1 · Submitted"],
    };
  });
  posts.push({
    author: "7",
    id: "4",
    concept: 2,
    body: focus[1][7],
    likes: ["1"],
  });
  for (let k = 1; k < 5; k++)
    for (let i = 0; i < 4; i++) {
      const concept = subs[i].concept,
        field = sectors[k],
        [explanation, eg, limits] = example(concept, field);
      subs.push({
        ...subs[i],
        id: k + "-" + i,
        author: demoUsers[k],
        title: [
          focus[k][0],
          "Visual checks in " + field,
          "Anticipating demand in " + field,
          "Missing data in " + field,
        ][i],
        field,
        explanation,
        example: eg,
        limits,
        references: "Revised proposal §2." + (4 + k),
      });
    }
  const demo: Attempt[] = [];
  for (let i = 0; i < 120; i++)
    for (let j = 0; j < 2; j++) {
      if (j && i % 7 === 0) continue;
      demo.push({
        id: i + "-" + j,
        owner: "",
        participant: "D" + i,
        field: sectors[i % 5],
        stage: j ? "Post" : "Baseline",
        score: 30 + (i % 29) + (i % 5) * 2 + j * (10 + (i % 13)),
        confidence: 2 + (i % 3) + j,
        barrier: [
          "Technical language",
          "Limited time",
          "Lack of training",
          "Privacy concerns",
          "Connectivity",
        ][(i % 11) % 5],
        perception: 3 + j,
        seconds: j ? 600 + i * 4 : 0,
        version: 1,
        date: "",
        answers: [],
      });
    }
  return {
    session: "0",
    fields: sectors,
    people,
    posts,
    subs,
    attempts: [],
    weight: 25,
    potential: 80,
    version: 1,
    runs: [],
    disabled: [],
    demo,
  };
}
const key = "hub-demo-v2";
async function request(action?: string, payload?: unknown) {
  const r = await fetch(api + "/hub/", {
    credentials: "include",
    method: action ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": document.cookie.match(/csrftoken=([^;]+)/)?.[1] || "",
    },
    body: action ? JSON.stringify({ action, payload }) : undefined,
  });
  if (!r.ok)
    throw Error((await r.json().catch(() => null))?.detail || "Request failed");
  const data: Hub = await r.json();
  data.definitions?.forEach((definition, i) => {
    if (lessons[i]) lessons[i][1] = definition;
  });
  return data;
}
export async function load(): Promise<Hub> {
  return api
    ? request()
    : JSON.parse(localStorage.getItem(key) || "null") || seed();
}
export function toggle<T>(list: T[], v: T) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}
export function canReview(u: Person, s: Submission) {
  return u.verified === s.field && s.author !== u.id && s.status !== "Draft";
}
export type Send = (
  action: string,
  payload?: any,
  to?: string,
  message?: string,
) => Promise<boolean>;
export type Props = { db: Hub; u: Person; send: Send; id: string };
export async function change(
  current: Hub,
  a: string,
  p: any = {},
): Promise<Hub> {
  if (api) return request(a, p);
  const d = structuredClone(current),
    find = (id: string) => d.people.find((x) => x.id === id)!,
    u = find(d.session),
    id = crypto.randomUUID();
  function requireOk(ok: unknown, msg = "Action unavailable") {
    if (!ok) throw Error(msg);
  }
  if (a === "logout") d.session = "";
  else if (a === "demo") {
    requireOk(
      [...demoUsers, ...demoReviewers, "2"].includes(p) && !find(p).blocked,
    );
    d.session = p;
  } else if (a === "register") {
    requireOk(
      !d.people.some((x) => x.email === p.email),
      "Email already registered",
    );
    d.people.push({ ...base, ...p, id, role: "User" });
    d.session = id;
  } else if (a === "login" || a === "reset") {
    let x = d.people.find((x) => x.email === p.email && !x.blocked);
    requireOk(
      x && (a === "login" ? x.password === p.password : x.code === p.code),
      "Check your demo credentials",
    );
    if (x) {
      x.password = p.password;
      d.session = x.id;
    }
  } else {
    requireOk(u && !u.blocked);
    const s = d.subs.find((x) => x.id === p.id)!,
      post = d.posts.find((x) => x.id === p.id)!;
    switch (a) {
      case "profile":
        Object.assign(u, p);
        break;
      case "consent":
        u.consent = p;
        if (!p)
          d.attempts
            .filter((t) => t.owner === u.id)
            .forEach((t) => delete t.participant);
        break;
      case "saved":
        u.saved = toggle(u.saved, p);
        break;
      case "following":
        u.following = toggle(u.following, p);
        break;
      case "read":
        u.notes = [];
        break;
      case "visit":
        u.recent = [p, ...u.recent.filter((i) => i !== p)].slice(0, 5);
        break;
      case "finish":
        u.seconds += Math.max(1, p.seconds);
        if (!u.done.includes(p.concept)) u.done.push(p.concept);
        break;
      case "submit":
        requireOk(p.status === "Draft" || p.publish === "on");
        requireOk(
          !s ||
            (s.author === u.id &&
              ["Draft", "Revision Requested"].includes(s.status)),
        );
        const history = s?.history || [];
        history.unshift(
          new Date().toLocaleString() +
            " · " +
            p.status +
            " · " +
            JSON.stringify(p),
        );
        d.subs = [
          { ...p, id: s?.id || id, author: u.id, history },
          ...d.subs.filter((x) => x !== s),
        ];
        break;
      case "review":
        requireOk(
          p.status !== "Approved" ||
            criteria.every((c) => p.checks?.includes(c)),
        );
        requireOk(
          canReview(u, s) &&
            (s.status === "Submitted"
              ? p.status === "Under Review"
              : s.status === "Under Review" && s.reviewer === u.id),
        );
        s.reviewer = u.id;
        s.status = p.status;
        s.feedback = p.feedback;
        s.history.unshift(
          new Date().toLocaleString() +
            " · " +
            u.name +
            " · " +
            p.status +
            " " +
            (p.feedback || "") +
            " " +
            (p.checks || ""),
        );
        if (s.status === "Approved") {
          s.status = "Published";
          s.history.unshift("Published · " + new Date().toLocaleString());
        }
        find(s.author).notes.unshift(
          s.title + " · " + s.status + " " + (p.feedback || ""),
        );
        break;
      case "post":
        d.posts.unshift({ ...p, id, author: u.id, likes: [] });
        if (p.parent)
          find(d.posts.find((x) => x.id === p.parent)!.author).notes.unshift(
            u.name + " replied to your discussion.",
          );
        break;
      case "like":
        post.likes = toggle(post.likes, u.id);
        break;
      case "report":
        post.reported = true;
        break;
      case "attempt":
        d.attempts.unshift({
          ...p,
          id,
          owner: u.id,
          participant:
            u.consent && sectors.includes(u.field) ? u.id : undefined,
        });
        break;
      case "rubric":
        requireOk(u.research);
        d.weight = p.weight;
        d.potential = p.potential;
        d.version++;
        break;
      case "run":
        requireOk(u.research);
        d.runs.unshift(p);
        break;
      default:
        requireOk(u.role === "Administrator");

        if (a === "visibility") d.disabled = toggle(d.disabled, p);
        if (a === "remove")
          d.posts = d.posts.filter((x) => x !== post && x.parent !== post.id);
        if (a === "dismiss") post.reported = false;
        if (a === "account") {
          const x = find(p.id);
          Object.assign(x, p);
          if ("verified" in p) {
            if (!p.verified)
              d.subs
                .filter(
                  (t) => t.reviewer === x.id && t.status === "Under Review",
                )
                .forEach((t) => {
                  t.status = "Submitted";
                  delete t.reviewer;
                });
            x.application = "";
            x.role = p.verified ? "Contributor" : "User";
            x.notes.unshift("Verification updated · " + x.role);
          }
        }
    }
  }
  localStorage.setItem(key, JSON.stringify(d));
  return d;
}
