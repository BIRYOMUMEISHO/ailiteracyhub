import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { api, type Attempt, type Props } from "./service";
import { sectors, barriers } from "./content";
import { Button, Select, values } from "./ui";
const round = (x: number) => Math.round(x * 10) / 10;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
function chart(
  title: string,
  data: Record<string, string | number>[],
  keys: string[],
) {
  return (
    <article>
      <h2>{title}</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={data}
          margin={{ top: 25, right: 12, left: 4, bottom: 6 }}
        >
          <CartesianGrid vertical={false} stroke="#e4ebee" />
          <XAxis
            dataKey="name"
            fontSize={11}
            interval={0}
            height={77}
            angle={-32}
            textAnchor="end"
          />
          <YAxis fontSize={12} />
          <Tooltip />
          <Legend />
          {keys.map((k, i) => (
            <Bar
              key={k}
              dataKey={k}
              fill={["#23456a", "#009987", "#edb361"][i]}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </article>
  );
}
function pair(rows: Attempt[]) {
  const paired = new Map<string, [Attempt, Attempt]>();
  for (const post of rows.filter((t) => t.stage === "Post")) {
    const pre = rows.find(
      (x) =>
        x.participant === post.participant &&
        x.version === post.version &&
        x.field === post.field &&
        x.stage === "Baseline" &&
        x.date <= post.date &&
        x.seconds < post.seconds,
    );
    if (pre && !paired.has(post.participant!))
      paired.set(post.participant!, [pre, post]);
  }
  return [...paired.values()];
}
export default function Research({ db, send, page }: Props & { page: string }) {
  const [field, F] = useState("All sectors"),
    [params, P] = useState<number[]>([]),
    [note, N] = useState(
      "Similar exposure time and access across participating teams.",
    );
  const [cohort, C] = useState(api ? "Live" : "Synthetic demonstration data");
  const fixed = cohort === "Synthetic demonstration data";
  const rows = (
    !fixed
      ? db.attempts.filter((t) => t.participant && t.version === db.version)
      : db.demo
  ).filter((t) => field === "All sectors" || field === t.field);
  const pairs = pair(rows),
    n = pairs.length,
    diffs = pairs.map(([a, b]) => b.score - a.score),
    delta = mean(diffs),
    sd = Math.sqrt(diffs.reduce((s, x) => s + (x - delta) ** 2, 0) / (n - 1)),
    margin = (1.96 * sd) / Math.sqrt(n);
  const participants = (f: string) =>
    fixed
      ? new Set(db.demo.filter((t) => t.field === f).map((t) => t.participant))
          .size
      : api
        ? db.participants?.[f] || 0
        : db.people.filter((x) => x.consent && x.field === f).length;
  const pre = mean(pairs.map((x) => x[0].score)),
    post = mean(pairs.map((x) => x[1].score)),
    count =
      field === "All sectors"
        ? sectors.reduce((sum, f) => sum + participants(f), 0)
        : participants(field);
  const sim = page === "simulation";
  const [base, reduction, coverage, mult] = params.length
    ? params
    : [n ? round(100 - pre) : 50, n ? round(delta) : 0, 0.6, 1];
  const project = (c: number, m = mult) =>
    round(Math.max(0, Math.min(100, base - c * reduction * m)));
  const stats = (data: (string | number)[][]) => (
    <div className="cards">
      {data.map(([x, y]) => (
        <article key={x}>
          <small>{x}</small>
          <h1>{y}</h1>
        </article>
      ))}
    </div>
  );
  async function csv() {
    if (api && !(await send("export", {}))) return;
    const data = [
      "pair,sector,version,baseline,post,change,confidence_pre,confidence_post,exposure_seconds,barrier",
      ...pairs.map(([a, b], i) =>
        [
          i + 1,
          a.field,
          a.version,
          a.score,
          b.score,
          b.score - a.score,
          a.confidence,
          b.confidence,
          b.seconds - a.seconds,
          a.barrier,
        ].join(","),
      ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
    a.download = (api ? "paired" : fixed ? "synthetic" : "local-demo") + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const groups = sectors
    .filter((f) => field === "All sectors" || f === field)
    .map((f) => {
      const subset = pairs.filter((x) => x[0].field === f);
      return {
        name: f,
        Baseline: subset.length
          ? round(mean(subset.map((x) => x[0].score)))
          : 0,
        Post: subset.length ? round(mean(subset.map((x) => x[1].score))) : 0,
        Participants: participants(f),
        Paired: subset.length,
      };
    });
  return (
    <div className="stack">
      <div className="row">
        <h1>{sim ? "Exposure simulation" : "Research analytics"}</h1>
        <Link to={sim ? "/research" : "/simulation"}>
          {sim ? "Research analytics" : "Open simulation"} →
        </Link>
      </div>
      <div className="row">
        <span className="badge">
          {api ? "Consenting records · v" + db.version : cohort}
          {sim ? " · Modelled scenarios" : ""}
        </span>
        {!api && (
          <Select
            items={["Synthetic demonstration data", "Local opt-in demo"]}
            value={cohort}
            label="Data source"
            onChange={(x) => {
              C(x);
              P([]);
            }}
          />
        )}
        <Select
          items={["All sectors", ...sectors]}
          value={field}
          onChange={(x) => {
            F(x);
            P([]);
          }}
          label="Sector"
        />
      </div>
      {sim ? (
        <>
          {stats([
            ["Assumed baseline gap", base],
            ["Projected sector gap", project(coverage)],
            ["Estimated reduction", round(base - project(coverage)) + " pts"],
          ])}
          <div className="split">
            <article className="stack">
              <h2>Scenario assumptions</h2>
              {[base, reduction, coverage, mult].map((v, i) => (
                <label key={i}>
                  {
                    [
                      "Baseline knowledge gap",
                      "Mean gap reduction",
                      "Participation coverage",
                      "Exposure effect multiplier",
                    ][i]
                  }{" "}
                  · {i === 2 ? Math.round(v * 100) + "%" : v}
                  <input
                    type="range"
                    min={i === 1 ? -100 : 0}
                    max={[100, 100, 1, 2][i]}
                    step={[0.1, 0.1, 0.01, 0.05][i]}
                    value={v}
                    onChange={(e) => {
                      let a = [base, reduction, coverage, mult];
                      a[i] = +e.target.value;
                      P(a);
                    }}
                  />
                </label>
              ))}
              <textarea
                aria-label="Assumptions"
                value={note}
                onChange={(e) => N(e.target.value)}
              />
              <Button
                onClick={() =>
                  send(
                    "run",
                    JSON.stringify({
                      cohort,
                      field,
                      base,
                      reduction,
                      coverage,
                      mult,
                      note,
                      projection: project(coverage),
                    }),
                    undefined,
                    "Scenario saved",
                  )
                }
              >
                Save scenario
              </Button>
            </article>
            <div className="stack">
              {chart(
                "Sensitivity to coverage",
                [0, 0.25, 0.5, 0.75, 1].map((c) => ({
                  name: c * 100 + "%",
                  Lower: project(c, mult * 0.75),
                  Selected: project(c),
                  Higher: project(c, mult * 1.25),
                })),
                ["Lower", "Selected", "Higher"],
              )}
              <article>
                <h2>Interpreting the model</h2>
                <p>
                  {n
                    ? (api ? "Observed" : "Synthetic") +
                      " post-exposure gap · " +
                      round(100 - post) +
                      " (mean reduction " +
                      round(delta) +
                      ")"
                    : "No observed pairs. Manual assumptions only."}
                </p>
                Effect varies by ±25%. Projections assume uniform exposure and
                linear change, bounded to 0–100. They cannot establish
                causality, adoption or future outcomes.
              </article>
            </div>
          </div>
          {db.runs.map((r, i) => {
            const row = JSON.parse(r);
            return (
              <article key={i}>
                <h3>
                  {row.field} · {row.projection} projected gap
                </h3>
                <p>{row.note}</p>
                <small>
                  Baseline {row.base} · Reduction {row.reduction} · Coverage{" "}
                  {round(row.coverage * 100)}% · Effect ×{row.mult}
                </small>
              </article>
            );
          })}
        </>
      ) : (
        <>
          {stats([
            ["Consenting participants", count],
            ["Completed pairs", n],
            ["Pair completion", count ? round((n / count) * 100) + "%" : "—"],
          ])}
          {!!n && (
            <>
              <div className="split">
                {chart(
                  "Comprehension by sector (%)",
                  groups.filter((x) => x.Paired),
                  ["Baseline", "Post"],
                )}
                {chart(
                  "Knowledge gap trend",
                  [
                    { name: "Baseline", Gap: round(100 - pre) },
                    { name: "Post-exposure", Gap: round(100 - post) },
                  ],
                  ["Gap"],
                )}
              </div>
              {stats([
                ["Baseline comprehension", round(pre) + "%"],
                ["Post-exposure comprehension", round(post) + "%"],
                ["Mean paired change", round(delta) + " pts"],
              ])}
              <article>
                <h2>Paired analysis</h2>
                <p>
                  {n >= 30 && sd > 0
                    ? "Approximate 95% CI " +
                      round(delta - margin) +
                      " to " +
                      round(delta + margin) +
                      " · Paired effect dz " +
                      round(delta / sd)
                    : "Insufficient pairs or variation for interval and effect estimates."}
                </p>
                <p>
                  Mean confidence{" "}
                  {round(mean(pairs.map((x) => x[0].confidence)))} →{" "}
                  {round(mean(pairs.map((x) => x[1].confidence)))}/5 · Exposure{" "}
                  {round(
                    mean(pairs.map(([a, b]) => b.seconds - a.seconds)) / 60,
                  )}{" "}
                  min · Utilisation potential{" "}
                  {round(
                    mean(
                      pairs.map(
                        ([, b]) =>
                          (b.score * db.potential) / 100 +
                          (b.perception * (100 - db.potential)) / 5,
                      ),
                    ),
                  )}
                  /100
                </p>
                <Button onClick={csv}>Export paired CSV</Button>
              </article>
            </>
          )}
          <div className="split">
            {chart("Sector participation", groups, ["Participants", "Paired"])}
            {chart(
              "Baseline barriers",
              barriers.map((name) => ({
                name,
                Responses: rows.filter(
                  (t) => t.stage === "Baseline" && t.barrier === name,
                ).length,
              })),
              ["Responses"],
            )}
          </div>
          <article>
            <h2>Provisional scoring · v{db.version}</h2>
            <p>
              Gap = 100 − comprehension. Other questions share the remaining
              points. Potential combines comprehension and perceived usefulness.
              Both rubrics require expert review. Synthetic assessment scores
              stay fixed.
            </p>
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault();
                let v = values(e.currentTarget);
                send(
                  "rubric",
                  { weight: +v.weight, potential: +v.potential },
                  undefined,
                  "New version saved",
                );
              }}
            >
              <label>
                Scenario weight (%)
                <input
                  type="number"
                  min="1"
                  max="97"
                  required
                  defaultValue={db.weight}
                  name="weight"
                />
              </label>
              <label>
                Potential comprehension weight (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  defaultValue={db.potential}
                  name="potential"
                />
              </label>
              <Button>Save new version</Button>
            </form>
          </article>
        </>
      )}
    </div>
  );
}
