import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

type Role = "resident" | "dispatcher" | "fire" | "police" | "medical" | "admin";
type Status = "Pending" | "Responding" | "Resolved" | "Cancelled";
type Urgency = "Unassessed" | "High" | "Medium" | "Low";
type IconName =
  | "home" | "file" | "plus" | "building" | "bell" | "user" | "shield"
  | "phone" | "arrow" | "fire" | "medical" | "police" | "pin" | "clock"
  | "search" | "check" | "logout" | "back" | "menu" | "edit" | "archive"
  | "users" | "settings" | "eye" | "help" | "filter" | "close";

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  active: boolean;
  phone: string;
  address?: string;
};

type HistoryItem = { id: string; text: string; time: string; actor: string };
type Incident = {
  id: string;
  owner: string;
  reporter: string;
  callback: string;
  kind: "Emergency" | "Assistance";
  type: string;
  location: string;
  description: string;
  created: string;
  status: Status;
  urgency: Urgency;
  assignedUnit: "" | "fire" | "police" | "medical";
  clarification: string;
  assessment: string;
  acknowledged: boolean;
  preparation: string;
  responseNotes: string;
  handover: string;
  outcome: string;
  archived: boolean;
  history: HistoryItem[];
};

type Agency = {
  id: string;
  name: string;
  type: "Police" | "Fire" | "Medical" | "Barangay";
  phone: string;
  address: string;
  hours: string;
  area: string;
  description: string;
  verified: boolean;
};

type LogItem = { id: string; text: string; actor: string; time: string };
type Database = { users: User[]; incidents: Incident[]; agencies: Agency[]; logs: LogItem[]; maintenance: LogItem[] };

const STORAGE_KEY = "helppoint-complete-demo-v1";
const SESSION_KEY = "helppoint-session-v1";
const DEMO_PASSWORD = "Help1234!";

const roleNames: Record<Role, string> = {
  resident: "Community Member",
  dispatcher: "Dispatcher",
  fire: "Fire Response Unit",
  police: "Police Response Unit",
  medical: "Ambulance / Medical Unit",
  admin: "System Administrator",
};

const icons: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  file: <><path d="M6 3h9l3 3v15H6z" /><path d="M14 3v4h4M9 11h6M9 15h6" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  building: <><path d="M4 21V7l8-4 8 4v14M8 10h2M14 10h2M8 14h2M14 14h2M10 21v-3h4v3" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.8-5 3.4-7 8-7s7.2 2 8 7" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  shield: <><path d="M12 22S20 18 20 11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-5" /></>,
  phone: <path d="M6.6 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-2.6a1 1 0 0 0-.8-1l-4.1-.8a1 1 0 0 0-1 .4l-.9 1.2a15.2 15.2 0 0 1-7.4-7.4L8 9a1 1 0 0 0 .4-1L7.6 4a1 1 0 0 0-1-.8Z" />,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  back: <><path d="M19 12H5M10 17l-5-5 5-5" /></>,
  fire: <path d="M13.5 2s.5 4-3 7c-3-2-1-5-1-5S4 8 4 14a8 8 0 0 0 16 0c0-4-2-7-5-9 0 3-1.5 4.5-1.5 4.5S14.5 5 13.5 2ZM12 20a3.5 3.5 0 0 1-3.5-3.5c0-2 1.5-3.5 3.5-5.5 2 2 3.5 3.5 3.5 5.5A3.5 3.5 0 0 1 12 20Z" />,
  medical: <><path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11Z" /><path d="M8 13h2l1-3 2 6 1-3h2" /></>,
  police: <><path d="M12 22S20 18 20 11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m12 7 .9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  logout: <><path d="M10 5V3H4v18h6v-2M14 8l4 4-4 4M8 12h10" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  edit: <><path d="m4 20 4.5-1 10-10-3.5-3.5-10 10zM13.5 6.5 17 10" /></>,
  archive: <><path d="M3 6h18v4H3zM5 10v10h14V10M10 14h4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9a2.5 2.5 0 1 1 3.3 2.4c-.8.3-1 1-1 1.8M12 17h.01" /></>,
  filter: <path d="M4 5h16l-6 7v5l-4 2v-7z" />,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className="icon" fill="none" height={size} viewBox="0 0 24 24" width={size}>{icons[name]}</svg>;
}

const now = () => new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const uid = (prefix = "") => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
const initialHistory = (text: string, actor: string): HistoryItem[] => [{ id: uid("H-"), text, actor, time: now() }];

function seedDatabase(): Database {
  const users: User[] = [
    { id: "resident", name: "Alex Santos", email: "resident@helppoint.demo", password: DEMO_PASSWORD, role: "resident", active: true, phone: "+63 917 123 4567", address: "Barangay 4" },
    { id: "dispatcher", name: "Mia Reyes", email: "dispatcher@helppoint.demo", password: DEMO_PASSWORD, role: "dispatcher", active: true, phone: "+63 917 200 1001" },
    { id: "fire", name: "Fire Unit 04", email: "fire@helppoint.demo", password: DEMO_PASSWORD, role: "fire", active: true, phone: "+63 917 200 1002" },
    { id: "police", name: "Police Unit 12", email: "police@helppoint.demo", password: DEMO_PASSWORD, role: "police", active: true, phone: "+63 917 200 1003" },
    { id: "medical", name: "Medical Unit 07", email: "medical@helppoint.demo", password: DEMO_PASSWORD, role: "medical", active: true, phone: "+63 917 200 1004" },
    { id: "admin", name: "System Admin", email: "admin@helppoint.demo", password: DEMO_PASSWORD, role: "admin", active: true, phone: "+63 917 200 1005" },
  ];
  const incidents: Incident[] = [
    {
      id: "HP-2024-1847", owner: "resident", reporter: "Alex Santos", callback: "+63 917 123 4567",
      kind: "Emergency", type: "Medical", location: "Rivera Street, Barangay 4",
      description: "An elderly neighbor fell and needs medical assistance.", created: now(), status: "Responding",
      urgency: "High", assignedUnit: "medical", clarification: "Patient is conscious and breathing.",
      assessment: "Priority medical response required.", acknowledged: true, preparation: "Two responders and trauma kit prepared.",
      responseNotes: "Initial assessment completed at scene.", handover: "", outcome: "", archived: false,
      history: initialHistory("Medical unit acknowledged the assignment", "Medical Unit 07"),
    },
    {
      id: "HP-2024-1793", owner: "resident", reporter: "Alex Santos", callback: "+63 917 123 4567",
      kind: "Emergency", type: "Fire", location: "Mabini Avenue", description: "Small electrical fire in a ground-floor shop.",
      created: now(), status: "Resolved", urgency: "High", assignedUnit: "fire", clarification: "Shop was evacuated.",
      assessment: "Fire unit required.", acknowledged: true, preparation: "Engine and four personnel dispatched.",
      responseNotes: "Electrical fire contained.", handover: "", outcome: "Scene made safe and owner briefed.", archived: false,
      history: initialHistory("Incident resolved by Fire Response Unit", "Dispatcher"),
    },
  ];
  const agencies: Agency[] = [
    { id: "A-1", name: "Central Community Hospital", type: "Medical", phone: "(02) 8123 4567", address: "15 Rivera Street", hours: "Open 24 hours", area: "Barangays 1–6", description: "Emergency and general medical assistance. Demonstration data only.", verified: true },
    { id: "A-2", name: "Barangay 4 Fire Station", type: "Fire", phone: "(02) 8345 0188", address: "8 Mabini Avenue", hours: "Open 24 hours", area: "Barangays 3–5", description: "Fire suppression and rescue assistance. Demonstration data only.", verified: true },
    { id: "A-3", name: "Central Police Precinct", type: "Police", phone: "(02) 8722 0650", address: "22 Rizal Road", hours: "Open 24 hours", area: "Central district", description: "Public safety and police assistance. Demonstration data only.", verified: true },
    { id: "A-4", name: "Barangay 4 Assistance Center", type: "Barangay", phone: "(02) 8000 4410", address: "Barangay 4 Hall", hours: "8:00 AM – 5:00 PM", area: "Barangay 4", description: "Community support and local coordination. Demonstration data only.", verified: false },
  ];
  return { users, incidents, agencies, logs: [{ id: uid("L-"), text: "HelpPoint demo initialized", actor: "System", time: now() }], maintenance: [] };
}

const navByRole: Record<Role, { label: string; icon: IconName }[]> = {
  resident: [
    { label: "Overview", icon: "home" }, { label: "Report emergency", icon: "plus" },
    { label: "Request assistance", icon: "help" }, { label: "Directory", icon: "building" },
    { label: "My reports", icon: "file" }, { label: "Notifications", icon: "bell" }, { label: "Profile", icon: "user" },
  ],
  dispatcher: [
    { label: "Overview", icon: "home" }, { label: "Incoming reports", icon: "file" },
    { label: "Active assignments", icon: "shield" }, { label: "Incident logs", icon: "clock" },
    { label: "Notifications", icon: "bell" }, { label: "Profile", icon: "user" },
  ],
  fire: [
    { label: "Overview", icon: "home" }, { label: "New assignments", icon: "fire" },
    { label: "Assignment history", icon: "file" }, { label: "Notifications", icon: "bell" }, { label: "Profile", icon: "user" },
  ],
  police: [
    { label: "Overview", icon: "home" }, { label: "New assignments", icon: "police" },
    { label: "Assignment history", icon: "file" }, { label: "Notifications", icon: "bell" }, { label: "Profile", icon: "user" },
  ],
  medical: [
    { label: "Overview", icon: "home" }, { label: "New assignments", icon: "medical" },
    { label: "Assignment history", icon: "file" }, { label: "Notifications", icon: "bell" }, { label: "Profile", icon: "user" },
  ],
  admin: [
    { label: "Overview", icon: "home" }, { label: "Accounts", icon: "users" },
    { label: "Directory management", icon: "building" }, { label: "Incident records", icon: "file" },
    { label: "Archived records", icon: "archive" }, { label: "System maintenance", icon: "settings" }, { label: "Profile", icon: "user" },
  ],
};

function StatusBadge({ status }: { status: Status }) {
  return <span className={`status ${status.toLowerCase()}`}><i />{status}</span>;
}

function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" | "danger" }) {
  return <div className={`system-notice ${tone}`}>{children}</div>;
}

function Empty({ title, text }: { title: string; text: string }) {
  return <div className="empty-list"><span><Icon name="file" /></span><strong>{title}</strong><p>{text}</p></div>;
}

function App() {
  const [db, setDb] = useState<Database>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "") as Database; } catch { return seedDatabase(); }
  });
  const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [page, setPage] = useState("Overview");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [trail, setTrail] = useState<{ page: string; id: string | null }[]>([]);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState("");
  const [mobileMore, setMobileMore] = useState(false);

  const user = db.users.find((item) => item.id === sessionId && item.active) || null;

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(db)), [db]);
  useEffect(() => {
    if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
    else localStorage.removeItem(SESSION_KEY);
  }, [sessionId]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const updateDb = (recipe: (draft: Database) => void) => {
    setDb((current) => {
      const next = structuredClone(current);
      recipe(next);
      return next;
    });
  };

  const navigate = (nextPage: string, id: string | null = null) => {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    setTrail((items) => [...items, { page, id: selectedId }]);
    setPage(nextPage);
    setSelectedId(id);
    setDirty(false);
    setMobileMore(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    setPage("Overview"); setSelectedId(null); setTrail([]); setDirty(false);
  };

  const goBack = () => {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    const previous = trail.at(-1) || { page: "Overview", id: null };
    setTrail((items) => items.slice(0, -1));
    setPage(previous.page); setSelectedId(previous.id); setDirty(false);
  };

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const logout = () => {
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
    setSessionId(null); setPage("Overview"); setSelectedId(null); setTrail([]); setDirty(false);
  };

  if (!user) {
    return <Auth db={db} setDb={setDb} onLogin={(id) => { setSessionId(id); setPage("Overview"); }} />;
  }

  const nav = navByRole[user.role];
  const initials = user.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  const notificationCount = getVisibleIncidents(db, user).flatMap((incident) => incident.history).length;
  const title = page === "Overview" ? `Good morning, ${user.name.split(" ")[0]}` : page;

  return (
    <div className="app-shell" onChange={(event) => { if ((event.target as HTMLElement).closest("form")) setDirty(true); }}>
      <aside className="sidebar">
        <button className="brand" onClick={goHome}><span className="brand-mark"><img src={`${import.meta.env.BASE_URL}helppoint-logo.svg`} alt="" aria-hidden="true" /></span><span>HelpPoint</span></button>
        <div className="user-card"><div className="avatar">{initials}</div><div><strong>{user.name}</strong><span>{roleNames[user.role]}</span></div></div>
        <nav className="side-nav" aria-label="Main navigation">
          {nav.map((item) => <button className={page === item.label ? "active" : ""} key={item.label} onClick={() => navigate(item.label)}><Icon name={item.icon} /><span>{item.label}</span></button>)}
        </nav>
        <button className="help-link" onClick={() => navigate("Help")}><Icon name="help" /><span>Help & documentation</span></button>
        <button className="logout-button" onClick={logout}><Icon name="logout" /><span>Sign out</span></button>
        <div className="sidebar-help"><span className="help-icon"><Icon name="shield" size={18} /></span><div><strong>Immediate danger?</strong><span>Contact official emergency services directly</span></div><a href="tel:911"><Icon name="phone" size={16} /> 911</a></div>
        <span className="version">Local demonstration · Browser storage only</span>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMore(true)}><Icon name="menu" /></button>
          <button className="mobile-brand" onClick={goHome}><span className="brand-mark"><img src={`${import.meta.env.BASE_URL}helppoint-logo.svg`} alt="" aria-hidden="true" /></span><strong>HelpPoint</strong></button>
          <span className="demo-label">DEMO ENVIRONMENT</span>
          <button className="top-alert" onClick={() => navigate("Notifications")}><Icon name="bell" size={19} />{notificationCount > 0 && <span>{Math.min(notificationCount, 9)}</span>}</button>
          <button className="top-avatar" onClick={() => navigate("Profile")}>{initials}</button>
        </header>
        <div className="page-wrap">
          {page !== "Overview" && (
            <div className="breadcrumb">
              <button onClick={goHome}>Home</button><span>/</span>
              {trail.length > 0 && selectedId && <><button onClick={goBack}>{trail.at(-1)?.page}</button><span>/</span></>}
              <strong>{page}</strong>
            </div>
          )}
          <header className="page-header">
            <div>
              {page !== "Overview" && <button className="back-button" onClick={goBack}><Icon name="back" size={16} /> Back</button>}
              <span className="mobile-eyebrow">{roleNames[user.role].toUpperCase()}</span>
              <h1>{title}</h1>
              <p>{pageDescription(page, user.role)}</p>
            </div>
            <span className="date-chip"><Icon name="clock" size={16} /> {new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</span>
          </header>
          {toast && <div className="toast" role="status"><Icon name="check" size={17} />{toast}</div>}
          <Page
            db={db} user={user} page={page} selectedId={selectedId} navigate={navigate}
            goBack={goBack} updateDb={updateDb} setDirty={setDirty} announce={announce} logout={logout}
          />
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.slice(0, 4).map((item) => <button className={page === item.label ? "active" : ""} key={item.label} onClick={() => navigate(item.label)}><Icon name={item.icon} size={20} /><span>{shortLabel(item.label)}</span></button>)}
        <button className={mobileMore ? "active" : ""} onClick={() => setMobileMore(true)}><Icon name="menu" size={20} /><span>More</span></button>
      </nav>

      {mobileMore && (
        <div className="mobile-sheet-backdrop" onClick={() => setMobileMore(false)}>
          <section className="mobile-sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-title"><strong>More</strong><button onClick={() => setMobileMore(false)}><Icon name="close" /></button></div>
            {nav.slice(4).map((item) => <button key={item.label} onClick={() => navigate(item.label)}><Icon name={item.icon} /><span>{item.label}</span><Icon name="arrow" size={16} /></button>)}
            <button onClick={() => navigate("Help")}><Icon name="help" /><span>Help & documentation</span><Icon name="arrow" size={16} /></button>
            <button className="sheet-logout" onClick={logout}><Icon name="logout" /><span>Sign out</span></button>
          </section>
        </div>
      )}
    </div>
  );
}

function Auth({ db, setDb, onLogin }: { db: Database; setDb: (db: Database) => void; onLogin: (id: string) => void }) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("resident@helppoint.demo");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const login = (event: FormEvent) => {
    event.preventDefault();
    const account = db.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (!account) return setError("The email or password is incorrect. Try a demo account below.");
    if (!account.active) return setError("This account is inactive. Contact a system administrator.");
    onLogin(account.id);
  };

  const register = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nextEmail = String(data.get("email")).trim().toLowerCase();
    const nextPassword = String(data.get("password"));
    if (db.users.some((item) => item.email.toLowerCase() === nextEmail)) return setError("An account already uses this email address.");
    if (nextPassword.length < 8) return setError("Password must contain at least 8 characters.");
    const next = structuredClone(db);
    next.users.push({ id: uid("U-"), name: String(data.get("name")), email: nextEmail, password: nextPassword, role: "resident", active: true, phone: String(data.get("phone")), address: String(data.get("address")) });
    next.logs.unshift({ id: uid("L-"), text: `Community member registered: ${nextEmail}`, actor: "Public registration", time: now() });
    setDb(next); setMode("login"); setEmail(nextEmail); setPassword(nextPassword); setError(""); setMessage("Account created. You can now sign in.");
  };

  return (
    <main className="login-screen">
      <section className="login-story">
        <div className="brand login-brand"><span className="brand-mark"><img src={`${import.meta.env.BASE_URL}helppoint-logo.svg`} alt="" aria-hidden="true" /></span><span>HelpPoint</span></div>
        <div><span className="eyebrow"><Icon name="shield" size={15} /> COMMUNITY SAFETY</span><h1>Help is closer<br />than you think.</h1><p>Report incidents, coordinate assistance, and stay connected to trusted community services.</p></div>
        <span className="login-footnote">Supporting community response · Not a replacement for official emergency services</span>
      </section>
      <section className="login-form-wrap">
        {mode === "login" && (
          <form className="login-form" onSubmit={login}>
            <span className="mobile-login-brand"><span className="brand-mark"><img src={`${import.meta.env.BASE_URL}helppoint-logo.svg`} alt="" aria-hidden="true" /></span>HelpPoint</span>
            <h2>Welcome back</h2><p>Sign in with your assigned HelpPoint account.</p>
            {message && <Notice tone="success">{message}</Notice>}
            {error && <Notice tone="danger">{error}</Notice>}
            <label className="field-label">Email address<input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} required /></label>
            <label className="field-label">Password
              <span className="password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility"><Icon name="eye" size={18} /></button></span>
            </label>
            <div className="login-options"><label><input type="checkbox" defaultChecked /> Keep me signed in</label><button type="button" onClick={() => { setMode("forgot"); setError(""); }}>Forgot password?</button></div>
            <button className="login-submit" type="submit">Sign in <Icon name="arrow" size={17} /></button>
            <button className="register-link" type="button" onClick={() => { setMode("register"); setError(""); }}>Create a community member account</button>
            <div className="account-picker">
              <div><strong>Demonstration accounts</strong><span>Select an account to fill its email. The role is identified automatically after sign-in.</span></div>
              <div className="account-options">
                {db.users.filter((item) => ["resident", "dispatcher", "fire", "police", "medical", "admin"].includes(item.id)).map((account) => (
                  <button className={email === account.email ? "selected" : ""} key={account.id} onClick={() => { setEmail(account.email); setPassword(DEMO_PASSWORD); setError(""); }} type="button">
                    <span>{account.name.split(" ").map((word) => word[0]).join("").slice(0, 2)}</span>
                    <div><strong>{roleNames[account.role]}</strong><small>{account.email}</small></div>{email === account.email && <Icon name="check" size={14} />}
                  </button>
                ))}
              </div>
              <small className="shared-password">Shared demo password: <strong>{DEMO_PASSWORD}</strong></small>
            </div>
          </form>
        )}
        {mode === "register" && (
          <form className="login-form" onSubmit={register}>
            <button className="auth-back" type="button" onClick={() => setMode("login")}><Icon name="back" size={16} /> Back to sign in</button>
            <h2>Create your account</h2><p>Public registration is available to community members only.</p>
            {error && <Notice tone="danger">{error}</Notice>}
            <div className="form-grid"><label className="field-label">Full name<input name="name" required /></label><label className="field-label">Callback number<input name="phone" required /></label></div>
            <label className="field-label">Home area / address<input name="address" required /></label>
            <label className="field-label">Email address<input name="email" type="email" required /></label>
            <label className="field-label">Password<input name="password" type="password" minLength={8} required /></label>
            <button className="login-submit" type="submit">Create community account</button>
          </form>
        )}
        {mode === "forgot" && (
          <form className="login-form" onSubmit={(event) => { event.preventDefault(); setMessage("Demo recovery complete. Use Help1234! to sign in."); setMode("login"); setPassword(DEMO_PASSWORD); }}>
            <button className="auth-back" type="button" onClick={() => setMode("login")}><Icon name="back" size={16} /> Back to sign in</button>
            <h2>Recover access</h2><p>This local demonstration does not send email. Enter a demo account email to restore its sample password.</p>
            <Notice tone="warning">Demo recovery never contacts a real email address.</Notice>
            <label className="field-label">Account email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <button className="login-submit" type="submit">Restore demo access</button>
          </form>
        )}
      </section>
    </main>
  );
}

type PageProps = {
  db: Database; user: User; page: string; selectedId: string | null;
  navigate: (page: string, id?: string | null) => void; goBack: () => void;
  updateDb: (recipe: (draft: Database) => void) => void;
  setDirty: (dirty: boolean) => void; announce: (message: string) => void; logout: () => void;
};

function Page(props: PageProps) {
  const { user, page } = props;
  if (page === "Help") return <HelpPage />;
  if (page === "Notifications") return <NotificationsPage {...props} />;
  if (page === "Profile") return <ProfilePage {...props} />;
  if (page === "Incident details") return <IncidentDetails {...props} />;

  if (user.role === "resident") {
    if (page === "Overview") return <ResidentDashboard {...props} />;
    if (page === "Report emergency" || page === "Request assistance") return <ReportForm {...props} kind={page === "Report emergency" ? "Emergency" : "Assistance"} />;
    if (page === "Directory") return <Directory {...props} admin={false} />;
    if (page === "My reports") return <IncidentList {...props} incidents={props.db.incidents.filter((item) => item.owner === user.id && !item.archived)} />;
  }
  if (user.role === "dispatcher") {
    if (page === "Overview") return <OperationsDashboard {...props} />;
    if (page === "Incoming reports") return <IncidentList {...props} incidents={props.db.incidents.filter((item) => !item.archived)} />;
    if (page === "Active assignments") return <IncidentList {...props} incidents={props.db.incidents.filter((item) => item.assignedUnit && !["Resolved", "Cancelled"].includes(item.status) && !item.archived)} />;
    if (page === "Incident logs") return <ActivityLog items={props.db.logs} />;
  }
  if (["fire", "police", "medical"].includes(user.role)) {
    const assigned = props.db.incidents.filter((item) => item.assignedUnit === user.role);
    if (page === "Overview") return <OperationsDashboard {...props} />;
    if (page === "New assignments") return <IncidentList {...props} incidents={assigned.filter((item) => !["Resolved", "Cancelled"].includes(item.status) && !item.archived)} />;
    if (page === "Assignment history") return <IncidentList {...props} incidents={assigned.filter((item) => ["Resolved", "Cancelled"].includes(item.status))} />;
  }
  if (user.role === "admin") {
    if (page === "Overview") return <AdminDashboard {...props} />;
    if (page === "Accounts") return <Accounts {...props} />;
    if (page === "Account editor") return <AccountEditor {...props} />;
    if (page === "Directory management") return <Directory {...props} admin />;
    if (page === "Agency editor") return <AgencyEditor {...props} />;
    if (page === "Incident records") return <IncidentList {...props} incidents={props.db.incidents.filter((item) => !item.archived)} />;
    if (page === "Archived records") return <IncidentList {...props} incidents={props.db.incidents.filter((item) => item.archived)} />;
    if (page === "System maintenance") return <Maintenance {...props} />;
  }
  return <Empty title="Page unavailable" text="This page is not available for your assigned role." />;
}

function ResidentDashboard(props: PageProps) {
  const mine = props.db.incidents.filter((item) => item.owner === props.user.id && !item.archived);
  return (
    <>
      <section className="welcome">
        <div className="welcome-content"><span className="eyebrow"><Icon name="shield" size={15} /> COMMUNITY SAFETY</span><h2>Your safety starts here.</h2><p>Report an incident, request help, or find trusted community services near you.</p>
          <button className="emergency-button" onClick={() => props.navigate("Report emergency")}><span><Icon name="plus" size={20} /></span>Report an emergency<Icon name="arrow" size={18} /></button>
        </div><div className="shield-art"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><span className="hero-shield"><Icon name="shield" size={70} /></span></div>
      </section>
      <section className="quick-grid">
        <button onClick={() => props.navigate("Request assistance")}><span className="quick-icon coral"><Icon name="help" /></span><span><strong>Request assistance</strong><small>Ask for non-critical support</small></span><Icon name="arrow" size={17} /></button>
        <button onClick={() => props.navigate("My reports")}><span className="quick-icon blue"><Icon name="file" /></span><span><strong>My reports</strong><small>Track submitted incidents</small></span><Icon name="arrow" size={17} /></button>
        <button onClick={() => props.navigate("Directory")}><span className="quick-icon mint"><Icon name="building" /></span><span><strong>Emergency contacts</strong><small>Find nearby demo services</small></span><Icon name="arrow" size={17} /></button>
      </section>
      <StatCards incidents={mine} />
      <section className="panel content-panel"><PanelHeading title="Recent reports" subtitle="Your latest incident activity" action="View all" onAction={() => props.navigate("My reports")} /><CompactIncidentRows incidents={mine.slice(0, 4)} navigate={props.navigate} /></section>
    </>
  );
}

function OperationsDashboard(props: PageProps) {
  const isDispatcher = props.user.role === "dispatcher";
  const incidents = isDispatcher ? props.db.incidents.filter((item) => !item.archived) : props.db.incidents.filter((item) => item.assignedUnit === props.user.role && !item.archived);
  return (
    <>
      <section className="role-hero"><div><span className="eyebrow"><Icon name="shield" size={15} /> {roleNames[props.user.role].toUpperCase()}</span><h2>{isDispatcher ? "Dispatch operations" : "Response workspace"}</h2><p>{isDispatcher ? "Review incoming reports, assess urgency, and coordinate response units manually." : "Acknowledge assignments and keep dispatch informed as the response progresses."}</p></div>
        <div className="role-stats"><div><strong>{incidents.filter((item) => item.status === "Pending").length}</strong><span>Pending</span></div><div><strong>{incidents.filter((item) => item.status === "Responding").length}</strong><span>Responding</span></div><div><strong>{incidents.filter((item) => item.status === "Resolved").length}</strong><span>Resolved</span></div></div>
      </section>
      <StatCards incidents={incidents} />
      <section className="panel content-panel"><PanelHeading title={isDispatcher ? "Priority incoming reports" : "Current assignments"} subtitle="Records requiring attention" /><CompactIncidentRows incidents={incidents.filter((item) => !["Resolved", "Cancelled"].includes(item.status))} navigate={props.navigate} /></section>
    </>
  );
}

function AdminDashboard(props: PageProps) {
  const active = props.db.users.filter((item) => item.active).length;
  const responders = props.db.users.filter((item) => ["fire", "police", "medical", "dispatcher"].includes(item.role)).length;
  const stats = [
    ["Total accounts", props.db.users.length, "users"], ["Active accounts", active, "check"],
    ["Responder accounts", responders, "shield"], ["Total incidents", props.db.incidents.length, "file"],
    ["Pending incidents", props.db.incidents.filter((item) => item.status === "Pending").length, "clock"],
    ["Resolved incidents", props.db.incidents.filter((item) => item.status === "Resolved").length, "check"],
    ["Registered agencies", props.db.agencies.length, "building"],
  ] as [string, number, IconName][];
  return (
    <>
      <section className="admin-stats">{stats.map(([label, value, icon]) => <article className="panel" key={label}><span><Icon name={icon} /></span><div><strong>{value}</strong><small>{label}</small></div></article>)}</section>
      <section className="panel content-panel"><PanelHeading title="Recent system activity" subtitle="Latest actions across the shared demo" /><ActivityRows items={props.db.logs.slice(0, 8)} /></section>
    </>
  );
}

function StatCards({ incidents }: { incidents: Incident[] }) {
  const statuses: Status[] = ["Pending", "Responding", "Resolved", "Cancelled"];
  return <section className="status-grid">{statuses.map((status) => <article className="panel" key={status}><StatusBadge status={status} /><strong>{incidents.filter((item) => item.status === status).length}</strong><small>Incidents</small></article>)}</section>;
}

function PanelHeading({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) {
  return <div className="section-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{action && <button className="text-button" onClick={onAction}>{action}<Icon name="arrow" size={15} /></button>}</div>;
}

function CompactIncidentRows({ incidents, navigate }: { incidents: Incident[]; navigate: (page: string, id?: string | null) => void }) {
  if (!incidents.length) return <Empty title="No incidents to display" text="New activity will appear here." />;
  return <div className="report-list">{incidents.map((incident) => <article className="report-row" key={incident.id}><span className={`report-icon ${incident.type.toLowerCase()}`}><Icon name={typeIcon(incident.type)} /></span><div className="report-main"><div><strong>{incident.type} · {incident.kind}</strong><StatusBadge status={incident.status} /></div><span><Icon name="pin" size={14} />{incident.location}</span></div><div className="report-meta"><strong>{incident.id}</strong><span>{incident.created}</span></div><button onClick={() => navigate("Incident details", incident.id)} aria-label={`Open ${incident.id}`}><Icon name="arrow" size={17} /></button></article>)}</div>;
}

function IncidentList(props: PageProps & { incidents: Incident[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const filtered = props.incidents.filter((item) => `${item.id} ${item.type} ${item.location} ${item.reporter}`.toLowerCase().includes(query.toLowerCase()) && (status === "All" || item.status === status));
  return (
    <section className="panel table-panel">
      <div className="table-toolbar"><div className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports, locations, or people" /></div><label className="compact-select"><Icon name="filter" size={16} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Pending</option><option>Responding</option><option>Resolved</option><option>Cancelled</option></select></label></div>
      {!filtered.length ? <Empty title="No matching incidents" text="Try changing the search or status filter." /> : (
        <div className="data-table incident-table"><div className="table-head"><span>Incident</span><span>Reporter / Location</span><span>Submitted</span><span>Status</span><span>Action</span></div>
          {filtered.map((incident) => <div className="table-row" key={incident.id}><div data-label="Incident"><strong>{incident.id}</strong><small>{incident.type} · {incident.kind}</small></div><div data-label="Reporter / Location"><strong>{incident.reporter}</strong><small>{incident.location}</small></div><div data-label="Submitted"><span>{incident.created}</span></div><div data-label="Status"><StatusBadge status={incident.status} /></div><div data-label="Action"><button className="small-outline" onClick={() => props.navigate("Incident details", incident.id)}>View details</button></div></div>)}
        </div>
      )}
    </section>
  );
}

function ReportForm(props: PageProps & { kind: "Emergency" | "Assistance" }) {
  const [step, setStep] = useState<"form" | "review" | "success">("form");
  const [data, setData] = useState({ type: props.kind === "Emergency" ? "Medical" : "Welfare check", location: "", description: "", callback: props.user.phone });
  const [reference, setReference] = useState("");
  const submit = () => {
    const id = `HP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}-${uid().slice(-3)}`;
    props.updateDb((draft) => {
      const incident: Incident = { id, owner: props.user.id, reporter: props.user.name, callback: data.callback, kind: props.kind, type: data.type, location: data.location, description: data.description, created: now(), status: "Pending", urgency: "Unassessed", assignedUnit: "", clarification: "", assessment: "", acknowledged: false, preparation: "", responseNotes: "", handover: "", outcome: "", archived: false, history: initialHistory(`${props.kind} report submitted`, props.user.name) };
      draft.incidents.unshift(incident); draft.logs.unshift({ id: uid("L-"), text: `${id} submitted and sent to dispatch`, actor: props.user.name, time: now() });
    });
    props.setDirty(false); setReference(id); setStep("success");
  };
  if (step === "success") return <section className="panel success-card"><span><Icon name="check" size={34} /></span><h2>Report received</h2><p>Your unique reference is <strong>{reference}</strong>. Dispatch can now review this record.</p><button className="primary-button" onClick={() => props.navigate("Incident details", reference)}>Track this report</button></section>;
  if (step === "review") return <section className="panel review-card"><Notice tone="warning">Review the details carefully before submitting. This demonstration does not contact real emergency services.</Notice><h2>Review your {props.kind.toLowerCase()} report</h2><dl><div><dt>Type</dt><dd>{data.type}</dd></div><div><dt>Location</dt><dd>{data.location}</dd></div><div><dt>Description</dt><dd>{data.description}</dd></div><div><dt>Callback</dt><dd>{data.callback}</dd></div></dl><div className="form-actions"><button className="secondary-button" onClick={() => setStep("form")}><Icon name="back" size={16} /> Edit details</button><button className={props.kind === "Emergency" ? "danger-button" : "primary-button"} onClick={submit}>Confirm and submit</button></div></section>;
  return (
    <section className="panel form-panel">
      {props.kind === "Emergency" && <Notice tone="danger"><strong>Immediate danger?</strong> Call 911 or the appropriate official emergency service first.</Notice>}
      <form onSubmit={(event) => { event.preventDefault(); setStep("review"); }}>
        <div className="form-section"><h3>Incident information</h3><p>Provide accurate details to help dispatch assess the request.</p></div>
        <label className="field-label">{props.kind === "Emergency" ? "Incident type" : "Assistance type"}<select value={data.type} onChange={(event) => setData({ ...data, type: event.target.value })}>{(props.kind === "Emergency" ? ["Medical", "Fire", "Police", "Other"] : ["Welfare check", "Transport assistance", "Barangay assistance", "Other"]).map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field-label">Physical location or nearest landmark<input value={data.location} onChange={(event) => setData({ ...data, location: event.target.value })} required placeholder="Street, barangay, or recognizable landmark" /></label>
        <label className="field-label">Describe the situation<textarea value={data.description} onChange={(event) => setData({ ...data, description: event.target.value })} required minLength={10} placeholder="Include what happened and any immediate risks." /></label>
        <label className="field-label">Callback number<input value={data.callback} onChange={(event) => setData({ ...data, callback: event.target.value })} required /></label>
        <div className="form-actions"><button className="secondary-button" type="button" onClick={props.goBack}>Cancel</button><button className={props.kind === "Emergency" ? "danger-button" : "primary-button"} type="submit">Review report <Icon name="arrow" size={16} /></button></div>
      </form>
    </section>
  );
}

function IncidentDetails(props: PageProps) {
  const incident = props.db.incidents.find((item) => item.id === props.selectedId);
  if (!incident || !canSeeIncident(props.user, incident)) return <Notice tone="danger">This incident is unavailable or restricted for your account.</Notice>;
  const updateIncident = (changes: Partial<Incident>, historyText: string) => {
    props.updateDb((draft) => {
      const target = draft.incidents.find((item) => item.id === incident.id)!;
      Object.assign(target, changes);
      target.history.push({ id: uid("H-"), text: historyText, actor: props.user.name, time: now() });
      draft.logs.unshift({ id: uid("L-"), text: `${incident.id} · ${historyText}`, actor: props.user.name, time: now() });
    });
    props.setDirty(false); props.announce("Incident record updated.");
  };
  const responder = ["fire", "police", "medical"].includes(props.user.role);
  return (
    <div className="details-layout">
      <div>
        <section className="panel detail-card">
          <div className="detail-title"><div><span className={`report-icon ${incident.type.toLowerCase()}`}><Icon name={typeIcon(incident.type)} /></span><div><h2>{incident.id}</h2><p>{incident.type} · {incident.kind}</p></div></div><StatusBadge status={incident.status} /></div>
          <div className="detail-grid"><Detail label="Reporter" value={incident.reporter} /><Detail label="Callback" value={incident.callback} /><Detail label="Submitted" value={incident.created} /><Detail label="Urgency" value={incident.urgency} /><Detail label="Location" value={incident.location} wide /><Detail label="Description" value={incident.description} wide /><Detail label="Assigned unit" value={incident.assignedUnit ? roleNames[incident.assignedUnit] : "Not assigned"} /></div>
          {incident.callback && <a className="call-link" href={`tel:${incident.callback}`}><Icon name="phone" size={17} /> Contact reporter: {incident.callback}</a>}
        </section>
        {props.user.role === "dispatcher" && <DispatcherControls incident={incident} onSave={updateIncident} />}
        {responder && <ResponderControls incident={incident} role={props.user.role} onSave={updateIncident} />}
        {props.user.role === "admin" && <AdminIncidentControls incident={incident} onSave={updateIncident} />}
      </div>
      <section className="panel timeline-card"><h3>Status timeline</h3><p>Updates shared across authorized accounts</p><div className="timeline">{[...incident.history].reverse().map((item) => <article key={item.id}><i /><div><strong>{item.text}</strong><span>{item.actor} · {item.time}</span></div></article>)}</div></section>
    </div>
  );
}

function DispatcherControls({ incident, onSave }: { incident: Incident; onSave: (changes: Partial<Incident>, text: string) => void }) {
  const [data, setData] = useState({ clarification: incident.clarification, assessment: incident.assessment, urgency: incident.urgency, assignedUnit: incident.assignedUnit, status: incident.status });
  return <section className="panel form-panel compact-form"><div className="form-section"><h3>Assess and coordinate</h3><p>Record clarification, assess urgency, and manually assign a response unit.</p></div><form onSubmit={(event) => { event.preventDefault(); onSave(data, `Dispatcher updated assessment, assignment, and status to ${data.status}`); }}>
    <label className="field-label">Reporter clarification notes<textarea value={data.clarification} onChange={(event) => setData({ ...data, clarification: event.target.value })} placeholder="Notes from callback or follow-up" /></label>
    <label className="field-label">Assessment notes<textarea value={data.assessment} onChange={(event) => setData({ ...data, assessment: event.target.value })} /></label>
    <div className="form-grid"><label className="field-label">Urgency<select value={data.urgency} onChange={(event) => setData({ ...data, urgency: event.target.value as Urgency })}><option>Unassessed</option><option>High</option><option>Medium</option><option>Low</option></select></label>
      <label className="field-label">Assign response unit<select value={data.assignedUnit} onChange={(event) => setData({ ...data, assignedUnit: event.target.value as Incident["assignedUnit"] })}><option value="">Not assigned</option><option value="fire">Fire Response Unit</option><option value="police">Police Response Unit</option><option value="medical">Ambulance / Medical Unit</option></select></label>
      <label className="field-label">Incident status<select value={data.status} onChange={(event) => setData({ ...data, status: event.target.value as Status })}><option>Pending</option><option>Responding</option><option>Resolved</option><option>Cancelled</option></select></label></div>
    <button className="primary-button" type="submit">Save coordination update</button>
  </form></section>;
}

function ResponderControls({ incident, role, onSave }: { incident: Incident; role: Role; onSave: (changes: Partial<Incident>, text: string) => void }) {
  const [data, setData] = useState({ preparation: incident.preparation, responseNotes: incident.responseNotes, handover: incident.handover, outcome: incident.outcome });
  if (incident.assignedUnit !== role) return <Notice tone="danger">This incident is not assigned to your response unit.</Notice>;
  return <section className="panel form-panel compact-form"><div className="form-section"><h3>Response actions</h3><p>Keep dispatch informed throughout the response.</p></div>
    {!incident.acknowledged ? <button className="primary-button acknowledge" onClick={() => onSave({ acknowledged: true, status: "Responding" }, `${roleNames[role]} acknowledged the assignment`)}><Icon name="check" size={17} /> Acknowledge assignment</button> : <Notice tone="success"><Icon name="check" size={16} /> Assignment acknowledged</Notice>}
    <form onSubmit={(event) => { event.preventDefault(); if (!incident.acknowledged) return; onSave(data, `${roleNames[role]} submitted response progress and outcome`); }}>
      <label className="field-label">Personnel and equipment preparation<textarea value={data.preparation} onChange={(event) => setData({ ...data, preparation: event.target.value })} required /></label>
      <label className="field-label">{role === "fire" ? "Firefighting / rescue actions" : role === "police" ? "Public safety actions" : "Medical assistance provided"}<textarea value={data.responseNotes} onChange={(event) => setData({ ...data, responseNotes: event.target.value })} required /></label>
      {role === "medical" && <label className="field-label">Patient handover information<textarea value={data.handover} onChange={(event) => setData({ ...data, handover: event.target.value })} /></label>}
      <label className="field-label">Response outcome<textarea value={data.outcome} onChange={(event) => setData({ ...data, outcome: event.target.value })} required /></label>
      <button className="primary-button" disabled={!incident.acknowledged} type="submit">Submit response update</button>
      {!incident.acknowledged && <small className="form-hint">Acknowledge the assignment before submitting response details.</small>}
    </form>
  </section>;
}

function AdminIncidentControls({ incident, onSave }: { incident: Incident; onSave: (changes: Partial<Incident>, text: string) => void }) {
  return <section className="panel form-panel compact-form"><div className="form-section"><h3>Record management</h3><p>Authorized administrative controls</p></div><div className="form-actions"><button className="secondary-button" onClick={() => onSave({ archived: !incident.archived }, incident.archived ? "Administrator restored incident record" : "Administrator archived completed incident")}><Icon name="archive" size={17} />{incident.archived ? "Restore record" : "Archive record"}</button></div></section>;
}

function Detail({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return <div className={wide ? "wide" : ""}><dt>{label}</dt><dd>{value || "Not provided"}</dd></div>;
}

function Directory(props: PageProps & { admin: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const results = props.db.agencies.filter((item) => `${item.name} ${item.area} ${item.description}`.toLowerCase().includes(query.toLowerCase()) && (category === "All" || item.type === category));
  const remove = (agency: Agency) => {
    if (!window.confirm(`Remove ${agency.name} from the directory?`)) return;
    props.updateDb((draft) => { draft.agencies = draft.agencies.filter((item) => item.id !== agency.id); draft.logs.unshift({ id: uid("L-"), text: `Removed agency: ${agency.name}`, actor: props.user.name, time: now() }); });
    props.announce("Directory entry removed.");
  };
  return <>
    <Notice tone="warning">Contact information shown here is demonstration data and is not verified for real-world emergency use.</Notice>
    <div className="directory-toolbar"><div className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search agency, service area, or service" /></div><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option><option>Police</option><option>Fire</option><option>Medical</option><option>Barangay</option></select>{props.admin && <button className="primary-button" onClick={() => props.navigate("Agency editor")}><Icon name="plus" size={17} /> Add agency</button>}</div>
    <section className="directory-grid">{results.map((agency) => <article className="panel agency-card" key={agency.id}><div className="agency-card-top"><span className={`agency-icon large ${agencyTone(agency.type)}`}><Icon name={typeIcon(agency.type)} size={25} /></span><span className={agency.verified ? "verified" : "unverified"}>{agency.verified && <Icon name="check" size={12} />}{agency.verified ? "Verified in demo" : "Unverified"}</span></div><h3>{agency.name}</h3><p>{agency.description}</p><div className="agency-details"><span><Icon name="pin" size={16} />{agency.address} · {agency.area}</span><span><Icon name="clock" size={16} />{agency.hours}</span></div><div className="agency-actions"><a href={`tel:${agency.phone.replace(/\D/g, "")}`}><Icon name="phone" size={17} />{agency.phone}</a>{props.admin && <><button onClick={() => props.navigate("Agency editor", agency.id)}><Icon name="edit" size={16} /> Edit</button><button className="delete-link" onClick={() => remove(agency)}><Icon name="archive" size={16} /> Remove</button></>}</div></article>)}</section>
  </>;
}

function AgencyEditor(props: PageProps) {
  const agency = props.db.agencies.find((item) => item.id === props.selectedId);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    props.updateDb((draft) => {
      const values: Agency = { id: agency?.id || uid("A-"), name: String(data.name), type: String(data.type) as Agency["type"], phone: String(data.phone), address: String(data.address), hours: String(data.hours), area: String(data.area), description: String(data.description), verified: data.verified === "on" };
      const index = draft.agencies.findIndex((item) => item.id === values.id);
      if (index >= 0) draft.agencies[index] = values; else draft.agencies.push(values);
      draft.logs.unshift({ id: uid("L-"), text: `${agency ? "Updated" : "Added"} agency: ${values.name}`, actor: props.user.name, time: now() });
    });
    props.setDirty(false); props.announce("Agency saved."); props.goBack();
  };
  return <section className="panel form-panel"><form onSubmit={save}><div className="form-section"><h3>{agency ? "Edit emergency agency" : "Add emergency agency"}</h3><p>Changes appear immediately in the community directory.</p></div><div className="form-grid"><label className="field-label">Agency name<input name="name" defaultValue={agency?.name} required /></label><label className="field-label">Category<select name="type" defaultValue={agency?.type || "Barangay"}><option>Police</option><option>Fire</option><option>Medical</option><option>Barangay</option></select></label><label className="field-label">Contact number<input name="phone" defaultValue={agency?.phone} required /></label><label className="field-label">Operating hours<input name="hours" defaultValue={agency?.hours} required /></label><label className="field-label">Address<input name="address" defaultValue={agency?.address} required /></label><label className="field-label">Service area<input name="area" defaultValue={agency?.area} required /></label></div><label className="field-label">Service description<textarea name="description" defaultValue={agency?.description} required /></label><label className="check-field"><input name="verified" type="checkbox" defaultChecked={agency?.verified} /> Mark information as verified in this demo</label><div className="form-actions"><button type="button" className="secondary-button" onClick={props.goBack}>Cancel</button><button className="primary-button" type="submit">Save agency</button></div></form></section>;
}

function Accounts(props: PageProps) {
  const [query, setQuery] = useState("");
  const users = props.db.users.filter((item) => `${item.name} ${item.email} ${roleNames[item.role]}`.toLowerCase().includes(query.toLowerCase()));
  const toggle = (account: User) => {
    if (account.id === props.user.id) return props.announce("You cannot deactivate your own administrator account.");
    props.updateDb((draft) => { const target = draft.users.find((item) => item.id === account.id)!; target.active = !target.active; draft.logs.unshift({ id: uid("L-"), text: `${target.active ? "Activated" : "Deactivated"} account: ${target.email}`, actor: props.user.name, time: now() }); });
  };
  return <section className="panel table-panel"><div className="table-toolbar"><div className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search accounts or roles" /></div><button className="primary-button" onClick={() => props.navigate("Account editor")}><Icon name="plus" size={17} /> Create staff account</button></div><div className="data-table account-table"><div className="table-head"><span>Account</span><span>Role</span><span>Status</span><span>Actions</span></div>{users.map((account) => <div className="table-row" key={account.id}><div data-label="Account"><strong>{account.name}</strong><small>{account.email}</small></div><div data-label="Role"><span>{roleNames[account.role]}</span></div><div data-label="Status"><span className={`account-status ${account.active ? "active" : "inactive"}`}>{account.active ? "Active" : "Inactive"}</span></div><div data-label="Actions" className="row-actions"><button onClick={() => props.navigate("Account editor", account.id)}><Icon name="edit" size={15} /> Edit</button><button onClick={() => toggle(account)}>{account.active ? "Deactivate" : "Activate"}</button></div></div>)}</div></section>;
}

function AccountEditor(props: PageProps) {
  const account = props.db.users.find((item) => item.id === props.selectedId);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); const email = String(data.email).toLowerCase();
    if (props.db.users.some((item) => item.email.toLowerCase() === email && item.id !== account?.id)) return props.announce("That email address is already in use.");
    props.updateDb((draft) => {
      const values: User = { id: account?.id || uid("U-"), name: String(data.name), email, password: String(data.password), phone: String(data.phone), role: String(data.role) as Role, active: data.active === "on" };
      const index = draft.users.findIndex((item) => item.id === values.id);
      if (index >= 0) draft.users[index] = values; else draft.users.push(values);
      draft.logs.unshift({ id: uid("L-"), text: `${account ? "Updated" : "Created"} account: ${values.email}`, actor: props.user.name, time: now() });
    });
    props.setDirty(false); props.goBack();
  };
  return <section className="panel form-panel"><form onSubmit={save}><div className="form-section"><h3>{account ? "Edit account" : "Create staff account"}</h3><p>Only administrators can create dispatcher, responder, and administrator accounts.</p></div><div className="form-grid"><label className="field-label">Full name<input name="name" defaultValue={account?.name} required /></label><label className="field-label">Email address<input name="email" type="email" defaultValue={account?.email} required /></label><label className="field-label">Phone number<input name="phone" defaultValue={account?.phone} required /></label><label className="field-label">Password<input name="password" type="password" minLength={8} defaultValue={account?.password || DEMO_PASSWORD} required /></label><label className="field-label">Role<select name="role" defaultValue={account?.role || "dispatcher"}>{Object.entries(roleNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><label className="check-field"><input name="active" type="checkbox" defaultChecked={account?.active ?? true} /> Account is active</label><div className="form-actions"><button type="button" className="secondary-button" onClick={props.goBack}>Cancel</button><button className="primary-button" type="submit">Save account</button></div></form></section>;
}

function NotificationsPage(props: PageProps) {
  const incidents = getVisibleIncidents(props.db, props.user);
  const updates = incidents.flatMap((incident) => incident.history.map((item) => ({ ...item, incident: incident.id }))).sort((a, b) => b.id.localeCompare(a.id));
  return <section className="panel content-panel"><PanelHeading title="Incident updates" subtitle="Notifications generated from shared incident activity" />{!updates.length ? <Empty title="You’re all caught up" text="New updates will appear here." /> : <div className="notification-list">{updates.map((item) => <button key={item.id} onClick={() => props.navigate("Incident details", item.incident)}><span><Icon name="bell" size={17} /></span><div><strong>{item.text}</strong><small>{item.incident} · {item.actor} · {item.time}</small></div><Icon name="arrow" size={16} /></button>)}</div>}</section>;
}

function ProfilePage(props: PageProps) {
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    props.updateDb((draft) => { const target = draft.users.find((item) => item.id === props.user.id)!; target.name = String(data.name); target.phone = String(data.phone); target.address = String(data.address); });
    props.setDirty(false); props.announce("Profile saved.");
  };
  return <div className="profile-layout"><section className="panel profile-summary"><div className="large-avatar">{props.user.name.split(" ").map((word) => word[0]).join("").slice(0, 2)}</div><h2>{props.user.name}</h2><p>{roleNames[props.user.role]}</p><span>{props.user.email}</span><button className="secondary-button" onClick={props.logout}><Icon name="logout" size={17} /> Sign out / switch account</button></section><section className="panel form-panel"><form onSubmit={save}><div className="form-section"><h3>Personal information</h3><p>Keep your contact information current.</p></div><label className="field-label">Full name<input name="name" defaultValue={props.user.name} required /></label><label className="field-label">Callback number<input name="phone" defaultValue={props.user.phone} required /></label><label className="field-label">Address / service base<input name="address" defaultValue={props.user.address} /></label><label className="field-label">Email address<input value={props.user.email} disabled /></label><button className="primary-button" type="submit">Save changes</button></form></section></div>;
}

function Maintenance(props: PageProps) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget); const note = String(data.get("note"));
    props.updateDb((draft) => { const item = { id: uid("M-"), text: note, actor: props.user.name, time: now() }; draft.maintenance.unshift(item); draft.logs.unshift({ ...item, id: uid("L-") }); });
    event.currentTarget.reset(); props.setDirty(false); props.announce("Maintenance note recorded.");
  };
  return <div className="details-layout"><section className="panel form-panel"><form onSubmit={submit}><div className="form-section"><h3>Record system issue or maintenance action</h3><p>This log documents administrative actions in the local demonstration.</p></div><label className="field-label">Maintenance note<textarea name="note" minLength={5} required /></label><button className="primary-button" type="submit">Record action</button></form><div className="maintenance-history"><h3>Maintenance history</h3><ActivityRows items={props.db.maintenance} /></div></section><section className="panel content-panel"><PanelHeading title="System activity log" subtitle="Actions recorded across all roles" /><ActivityRows items={props.db.logs} /></section></div>;
}

function ActivityLog({ items }: { items: LogItem[] }) {
  return <section className="panel content-panel"><PanelHeading title="Incident and activity logs" subtitle="Shared historical actions" /><ActivityRows items={items} /></section>;
}

function ActivityRows({ items }: { items: LogItem[] }) {
  if (!items.length) return <Empty title="No activity recorded" text="New system actions will appear here." />;
  return <div className="activity-rows">{items.map((item) => <article key={item.id}><span><Icon name="clock" size={16} /></span><div><strong>{item.text}</strong><small>{item.actor} · {item.time}</small></div></article>)}</div>;
}

function HelpPage() {
  const topics = [
    ["Submitting a report", "Provide a clear location, callback number, and description. Review the report before sending it to dispatch."],
    ["How assignments work", "Dispatchers manually assess incidents and assign the appropriate Fire, Police, or Medical response unit."],
    ["Status meanings", "Pending means awaiting action, Responding means a unit is active, and Resolved means the response is complete."],
    ["Demo limitations", "Data is stored only in this browser. No real calls, messages, GPS tracking, or emergency dispatching occurs."],
  ];
  return <section className="help-grid">{topics.map(([title, text], index) => <article className="panel" key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</section>;
}

function getVisibleIncidents(db: Database, user: User) {
  if (user.role === "resident") return db.incidents.filter((item) => item.owner === user.id);
  if (["fire", "police", "medical"].includes(user.role)) return db.incidents.filter((item) => item.assignedUnit === user.role);
  return db.incidents;
}

function canSeeIncident(user: User, incident: Incident) {
  if (user.role === "resident") return incident.owner === user.id;
  if (["fire", "police", "medical"].includes(user.role)) return incident.assignedUnit === user.role;
  return true;
}

function typeIcon(type: string): IconName {
  if (type.toLowerCase().includes("fire")) return "fire";
  if (type.toLowerCase().includes("police")) return "police";
  if (type.toLowerCase().includes("medical")) return "medical";
  return "shield";
}

function agencyTone(type: Agency["type"]) {
  return type === "Fire" ? "orange" : type === "Police" ? "blue" : "mint";
}

function pageDescription(page: string, role: Role) {
  const descriptions: Record<string, string> = {
    Overview: role === "resident" ? "Community assistance and incident updates in one place." : "Monitor the records and actions assigned to your role.",
    "Report emergency": "Provide clear details so dispatch can review the incident.",
    "Request assistance": "Request non-critical community support.",
    Directory: "Search demonstration emergency and community contacts.",
    "Directory management": "Manage the shared emergency contact directory.",
    "My reports": "Track reports submitted from your account.",
    "Incoming reports": "Review and assess community submissions.",
    "Active assignments": "Monitor assigned response units and progress.",
    "New assignments": "Acknowledge and respond to incidents assigned to your unit.",
    "Assignment history": "Review completed and cancelled assignments.",
    Accounts: "Manage community, staff, and administrator access.",
    "Incident records": "Search and review shared incident records.",
    "Archived records": "Review records removed from active views.",
    "System maintenance": "Document issues and administrative actions.",
    Notifications: "Updates generated by shared incident activity.",
    Profile: "Manage your account and contact details.",
    Help: "Guidance for using this local demonstration.",
    "Incident details": "Review the shared incident record and authorized actions.",
  };
  return descriptions[page] || "HelpPoint community safety workspace.";
}

function shortLabel(label: string) {
  return label.replace("Report emergency", "Report").replace("Request assistance", "Assist").replace("New assignments", "Assignments").replace("Active assignments", "Assignments").replace("Directory management", "Directory");
}

export default App;
