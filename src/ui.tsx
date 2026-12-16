import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  Database,
  Network,
  ScanEye,
  ChartNoAxesCombined,
  Scale,
  Shapes,
  UserCheck,
  Bookmark,
} from "lucide-react";
import { lessons } from "./content";
import type { Person, Props } from "./service";
export { Button } from "./components/ui/button";
export function Logo() {
  return (
    <Link to="/welcome" className="logo">
      <BookOpen />
      AI Literacy Hub
    </Link>
  );
}
export function Avatar({ person: p }: { person: Person }) {
  return (
    <Link className="avatar" to={"/profile/" + p.id}>
      <b>
        {p.name
          .split(" ")
          .map((x) => x[0])
          .slice(0, 2)}
      </b>
      <span>
        {p.name} {p.verified && <BadgeCheck size={16} />}
        <small>{p.field}</small>
      </span>
    </Link>
  );
}
export function Select({
  items,
  value,
  onChange,
  label,
}: {
  items: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {items.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Heading({
  title,
  to,
  action = "View all",
}: {
  title: string;
  to?: string;
  action?: string;
}) {
  return (
    <div className="row">
      <h2>{title}</h2>
      {to && (
        <Link to={to}>
          {action} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export const icons = [
  BrainCircuit,
  Database,
  Network,
  ScanEye,
  ChartNoAxesCombined,
  Scale,
  Shapes,
  UserCheck,
];
export function Cards({
  ids,
  u,
  send,
  field,
}: { ids: number[]; field?: string } & Pick<Props, "u" | "send">) {
  return (
    <div className="cards">
      {ids.map((i) => {
        let Icon = icons[i];
        return (
          <article key={i}>
            <div className="row">
              <i className={"tile c" + i}>
                <Icon />
              </i>
              <button
                aria-label={"Bookmark " + lessons[i][0]}
                aria-pressed={u.saved.includes(i)}
                onClick={() => send("saved", i)}
              >
                <Bookmark
                  fill={u.saved.includes(i) ? "currentColor" : "none"}
                />
              </button>
            </div>
            <h3>
              <Link
                to={
                  "/learn/" +
                  i +
                  (field ? "?field=" + encodeURIComponent(field) : "")
                }
              >
                {lessons[i][0]}
              </Link>
            </h3>
            <small>
              {u.done.includes(i) ? "Completed" : "Concept " + (i + 1)}　·　
              {3 + (i % 4)} min read
            </small>
          </article>
        );
      })}
      {!ids.length && <p>No matching concepts.</p>}
    </div>
  );
}
export function values(f: HTMLFormElement) {
  return Object.fromEntries(new FormData(f)) as Record<string, string>;
}
