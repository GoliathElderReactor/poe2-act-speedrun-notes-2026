import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, errorText, fetchJson } from "../api";
import type { ClassNotes as ClassNotesData, RosterEntry } from "../types";

interface Props {
  classes: RosterEntry[];
}

export default function ClassNotes({ classes }: Props) {
  const [chosen, setChosen] = useState("");
  const [notes, setNotes] = useState<ClassNotesData | null>(null);
  const [error, setError] = useState("");

  const activeClass = chosen !== "" ? chosen : (classes[0]?.name ?? "");

  useEffect(() => {
    if (activeClass === "") {
      return;
    }

    const controller = new AbortController();

    fetchJson<ClassNotesData>(
      `${API_BASE}/api/notes?class=${encodeURIComponent(activeClass)}`,
      controller.signal,
    )
      .then((data) => {
        setNotes(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorText(cause));
        }
      });

    return () => controller.abort();
  }, [activeClass]);

  const entry = classes.find((item) => item.name === notes?.class_name);

  return (
    <section style={styles.section}>
      <div style={styles.controls}>
        <div style={styles.chips}>
          {classes.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setChosen(item.name)}
              style={item.name === activeClass ? styles.chipActive : styles.chip}
            >
              {item.name}
              {item.legacy ? " · legacy" : ""}
            </button>
          ))}
        </div>
      </div>

      {error !== "" && <p style={styles.error}>{error}</p>}

      {classes.length === 0 && (
        <p style={styles.muted}>
          No class notes loaded. Start the backend to read the snapshot.
        </p>
      )}

      {notes !== null && (
        <article style={styles.panel}>
          <header style={styles.panelHead}>
            <h2 style={styles.panelTitle}>{notes.class_name}</h2>
            {entry?.legacy ? (
              <span style={styles.legacyTag}>legacy class</span>
            ) : (
              <span style={styles.tag}>route notes</span>
            )}
          </header>

          <h3 style={styles.subTitle}>Route notes</h3>
          <ul style={styles.noteList}>
            {notes.route_notes.map((line) => (
              <li key={line} style={styles.note}>
                {line}
              </li>
            ))}
          </ul>

          <h3 style={styles.subTitle}>Key gems</h3>
          <ul style={styles.gemList}>
            {notes.key_gems.map((gem) => (
              <li key={gem} style={styles.gem}>
                {gem}
              </li>
            ))}
          </ul>
        </article>
      )}
    </section>
  );
}

const styles = {
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  chip: {
    padding: "6px 12px",
    borderRadius: "999px",
    border: "1px solid #3a2f27",
    background: "#191512",
    color: "#bcaaa0",
    fontSize: "13px",
    cursor: "pointer",
  },
  chipActive: {
    padding: "6px 12px",
    borderRadius: "999px",
    border: "1px solid #a06a3c",
    background: "#2b1e14",
    color: "#f2c79b",
    fontSize: "13px",
    cursor: "pointer",
  },
  error: {
    margin: 0,
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #6b3a2a",
    background: "#241713",
    color: "#e8b49b",
    fontSize: "13px",
  },
  muted: {
    margin: 0,
    color: "#a2938a",
    fontSize: "13px",
  },
  panel: {
    padding: "20px 22px",
    borderRadius: "12px",
    border: "1px solid #2e2620",
    background: "#191512",
  },
  panelHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    margin: "0 0 16px 0",
  },
  panelTitle: {
    margin: 0,
    fontSize: "20px",
    color: "#f6ece4",
  },
  tag: {
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #4a3527",
    color: "#d99355",
    fontSize: "12px",
  },
  legacyTag: {
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #7a5636",
    background: "#2b1e14",
    color: "#f2c79b",
    fontSize: "12px",
  },
  subTitle: {
    margin: "0 0 8px",
    fontSize: "11px",
    letterSpacing: "1.4px",
    textTransform: "uppercase",
    color: "#a2938a",
  },
  noteList: {
    margin: "0 0 20px",
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  note: {
    padding: "7px 12px",
    borderRadius: "7px",
    background: "#201a16",
    fontSize: "13px",
    lineHeight: 1.5,
    color: "#e6d9cf",
  },
  gemList: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  gem: {
    padding: "4px 10px",
    borderRadius: "7px",
    border: "1px solid #6f4a2c",
    background: "#241a13",
    fontSize: "12px",
    color: "#f0c9a8",
  },
} satisfies Record<string, CSSProperties>;
