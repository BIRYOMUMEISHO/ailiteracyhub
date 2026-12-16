import { useState, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardCheck,
  Bookmark,
  Send as Plane,
  Settings,
  Bell,
  PanelLeft,
  Search,
  ChartColumn,
  SlidersHorizontal,
  ShieldCheck,
  ListChecks,
  Menu,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { load, change, api, type Send } from "./service";
import { Avatar, Logo } from "./ui";
import Learning from "./learning";
import Community from "./community";
import Review from "./review";
import Accounts from "./accounts";
import Assessment from "./assessment";
import "@fontsource-variable/inter/index.css";
import "./style.css";
const Research = lazy(() => import("./research"));
const client = new QueryClient();
const loading = (
  <div className="animate-pulse p-10" role="status">
    Loading workspace…
  </div>
);
function App() {
  const { data: db, error } = useQuery({
    queryKey: ["hub"],
    queryFn: load,
    staleTime: Infinity,
  });
  const nav = useNavigate(),
    { pathname, search } = useLocation(),
    [, path, id = ""] = pathname.split("/"),
    page = path || "dashboard";
  const [collapsed, set] = useState(false),
    [open, menu] = useState(false),
    [msg, toast] = useState("");
  useEffect(() => {
    menu(false);
    window.scrollTo(0, 0);
  }, [pathname, search]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => toast(""), 3500);
      return () => clearTimeout(t);
    }
  }, [msg]);
  if (!db)
    return error ? (
      <p>Workspace unavailable. Check the API connection.</p>
    ) : (
      loading
    );
  const u = db.people.find((x) => x.id === db.session)!;
  const send: Send = async (a, p, to, message) => {
    try {
      const fresh = await change(client.getQueryData(["hub"])!, a, p);
      client.setQueryData(["hub"], fresh);
      if (to) nav(to);
      if (message) toast(message);
      return true;
    } catch (e) {
      toast((e as Error).message);
      return false;
    }
  };
  const props = { db, u, send, id },
    note = msg && (
      <div role="status" className="toast">
        {msg}
      </div>
    );
  if (!u || ["welcome", "login", "register", "recover"].includes(page))
    return (
      <>
        <Accounts {...props} page={page} key={page} />
        {note}
      </>
    );
  const links: [string, string, typeof Menu][] = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["library", "Learning library", BookOpen],
    ["assessments", "Assessments", ClipboardCheck],
    ["bookmarks", "Bookmarks", Bookmark],
    ["community", "Community", Users],
    ["submissions", "My submissions", Plane],
  ];
  if (u.verified) links.push(["review", "Review queue", ListChecks]);
  if (u.research)
    links.push(
      ["research", "Research analytics", ChartColumn],
      ["simulation", "Simulation", SlidersHorizontal],
    );
  if (u.role === "Administrator")
    links.push(["admin", "Administration", ShieldCheck]);
  const active =
    (
      {
        learn: "library",
        submit: "submissions",
        results: "assessments",
      } as Record<string, string>
    )[page] || page;
  return (
    <div className={(collapsed ? "compact " : "") + (open ? "open" : "")}>
      {open && (
        <button
          aria-label="Close navigation"
          className="shade"
          onClick={() => menu(false)}
        />
      )}
      <aside>
        <Logo />
        <nav>
          {links.map(([key, label, Icon], i) => (
            <div key={key}>
              {[0, 4, 6].includes(i) && (
                <em>
                  {i === 0
                    ? "Learning"
                    : i === 4
                      ? "Collaboration"
                      : "Workspace"}
                </em>
              )}
              <Link
                aria-label={label}
                aria-current={key === active ? "page" : undefined}
                to={"/" + key}
                onClick={() => menu(false)}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            </div>
          ))}
        </nav>
        <div className="foot">
          <Link to="/settings" aria-label="Settings">
            <Settings />
            <span>Settings</span>
          </Link>
          <button
            aria-label="Log out"
            onClick={() => send("logout", {}, "/login")}
          >
            <LogOut />
            <span>{api ? "Log out" : "Switch demo account"}</span>
          </button>
        </div>
      </aside>
      <div className="body">
        <header>
          <button
            aria-label="Collapse sidebar"
            className="desktop"
            onClick={() => set(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            aria-label="Menu"
            className="mobile"
            onClick={() => menu(!open)}
          >
            <Menu />
          </button>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              nav(
                "/library?q=" +
                  encodeURIComponent(
                    String(new FormData(e.currentTarget).get("q")),
                  ),
              );
            }}
          >
            <Search />
            <input
              name="q"
              type="search"
              aria-label="Search concepts"
              placeholder="Search concepts and topics…"
            />
          </form>
          {!api && (
            <Link className="badge" to="/login">
              Demo
            </Link>
          )}
          <Link className="bell" aria-label="Notifications" to="/notifications">
            <Bell />
            {!!u.notes.length && <b />}
          </Link>
          <Avatar person={u} />
          <Link aria-label="Account settings" to="/settings">
            <ChevronDown size={16} />
          </Link>
        </header>
        <main key={pathname + search}>
          <Suspense fallback={loading}>
            {["dashboard", "library", "learn", "bookmarks"].includes(page) ? (
              <Learning {...props} page={page} />
            ) : page === "community" ? (
              <Community {...props} />
            ) : ["submissions", "submit", "review"].includes(page) ? (
              <Review {...props} page={page} />
            ) : ["results", "assessments"].includes(page) ? (
              <Assessment {...props} page={page} />
            ) : ["research", "simulation"].includes(page) && u.research ? (
              <Research {...props} page={page} />
            ) : (
              <Accounts {...props} page={page} />
            )}
          </Suspense>
        </main>
      </div>
      {note}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
);
