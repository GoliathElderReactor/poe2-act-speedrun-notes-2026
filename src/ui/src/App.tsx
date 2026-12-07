import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import ActRoute from "./components/ActRoute";
import GemVendorMap from "./components/GemVendorMap";
import ClassNotes from "./components/ClassNotes";
import { API_BASE, errorText, fetchJson } from "./api";
import type { Catalog } from "./types";

type TabId = "route" | "vendors" | "notes";

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "route", label: "Act Route" },
  { id: "vendors", label: "Gem Vendors" },
  { id: "notes", label: "Class Notes" },
];

const FALLBACK_ACTS = [1, 2, 3, 4, 5, 6];

export default function App() {
  const [tab, setTab] = useState<TabId>("route");
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetchJson<Catalog>(`${API_BASE}/api/classes`, controller.signal)
      .then((data) => {
        setCatalog(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorText(cause));
        }
      });

    return () => controller.abort();
  }, []);

  const acts = catalog?.acts ?? FALLBACK_ACTS;
  const classes = catalog?.classes ?? [];

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>PoE 2 Act Speedrun Notes</h1>
          <p style={styles.subtitle}>
            Act route · gem vendor map · class notes
          </p>
        </div>
        <span style={styles.badge}>Read-only</span>
      </header>

      {error !== "" && (
        <div style={styles.error}>
          Backend is not reachable ({error}). Start it with{" "}
          <code style={styles.code}>python src/backend/main.py</code>.
        </div>
      )}

      <nav style={styles.tabs}>
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            style={tab === item.id ? styles.tabActive : styles.tab}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main style={styles.content}>
        {tab === "route" && <ActRoute acts={acts} classes={classes} />}
        {tab === "vendors" && <GemVendorMap acts={acts} />}
        {tab === "notes" && <ClassNotes classes={classes} />}
      </main>

      <footer style={styles.footer}>
        Community reference · read-only, no game memory is read
        {catalog !== null ? ` · ${catalog.vendors} vendor rows` : ""}
      </footer>
    </div>
  );
}

const styles = {
  app: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100%",
    padding: "28px 32px",
    boxSizing: "border-box",
    gap: "14px",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
  },
  title: {
    margin: 0,
    fontSize: "26px",
    letterSpacing: "0.4px",
    color: "#f6ece4",
  },
  subtitle: {
    margin: "6px 0 0",
    fontSize: "13px",
    color: "#a2938a",
  },
  badge: {
    padding: "4px 10px",
    borderRadius: "999px",
    border: "1px solid #4a3527",
    color: "#d99355",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  error: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #6b3a2a",
    background: "#241713",
    color: "#e8b49b",
    fontSize: "13px",
  },
  code: {
    fontFamily: "Consolas, ui-monospace, monospace",
    color: "#f0c9a8",
  },
  tabs: {
    display: "flex",
    gap: "8px",
    boxShadow: "inset 0 -1px 0 #2e2620",
    padding: "0 0 10px 0",
  },
  tab: {
    padding: "8px 18px",
    borderRadius: "8px",
    border: "1px solid transparent",
    background: "transparent",
    color: "#a2938a",
    fontSize: "14px",
    cursor: "pointer",
  },
  tabActive: {
    padding: "8px 18px",
    borderRadius: "8px",
    border: "1px solid #6f4a2c",
    background: "#241a13",
    color: "#f7e3cf",
    fontSize: "14px",
    cursor: "pointer",
  },
  content: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    fontSize: "11px",
    color: "#6e6159",
  },
} satisfies Record<string, CSSProperties>;
