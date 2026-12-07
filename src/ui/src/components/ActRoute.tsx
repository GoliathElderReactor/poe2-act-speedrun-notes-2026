import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, actLabel, errorText, fetchJson } from "../api";
import type { ActRoute as ActRouteData, RosterEntry } from "../types";

interface Props {
  acts: number[];
  classes: RosterEntry[];
}

export default function ActRoute({ acts, classes }: Props) {
  const [act, setAct] = useState(1);
  const [className, setClassName] = useState("");
  const [route, setRoute] = useState<ActRouteData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetchJson<ActRouteData>(
      `${API_BASE}/api/route?act=${act}&class=${encodeURIComponent(className)}`,
      controller.signal,
    )
      .then((data) => {
        setRoute(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorText(cause));
        }
      });

    return () => controller.abort();
  }, [act, className]);

  return (
    <section style={styles.section}>
      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <span style={styles.label}>Act</span>
          <div style={styles.chips}>
            {acts.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAct(value)}
                style={value === act ? styles.chipActive : styles.chip}
              >
                {actLabel(value)}
              </button>
            ))}
          </div>
        </div>

        <label style={styles.controlGroup}>
          <span style={styles.label}>Class</span>
          <select
            value={className}
            onChange={(event) => setClassName(event.target.value)}
            style={styles.select}
          >
            <option value="">Shared route</option>
            {classes.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {entry.name}
                {entry.legacy ? " · legacy" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error !== "" && <p style={styles.error}>{error}</p>}

      {route === null ? (
        <p style={styles.muted}>Loading the route…</p>
      ) : (
        <article style={styles.panel}>
          <header style={styles.panelHead}>
            <h2 style={styles.panelTitle}>Act {route.act}</h2>
            <span style={styles.tag}>{route.class_name}</span>
          </header>

          <ol style={styles.steps}>
            {route.quest_order.map((step, index) => (
              <li key={step} style={styles.step}>
                <span style={styles.stepNumber}>{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div style={styles.split}>
            <div style={styles.block}>
              <h3 style={styles.subTitle}>Zones to skip</h3>
              <ul style={styles.plainList}>
                {route.zones_to_skip.map((zone) => (
                  <li key={zone} style={styles.skipItem}>
                    {zone}
                  </li>
                ))}
              </ul>
            </div>

            <div style={styles.swapCard}>
              <h3 style={styles.subTitle}>Swap point</h3>
              <p style={styles.swapText}>{route.swap_point}</p>
            </div>
          </div>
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
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "16px",
  },
  controlGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },
  label: {
    fontSize: "11px",
    letterSpacing: "1.4px",
    textTransform: "uppercase",
    color: "#a2938a",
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
  select: {
    padding: "7px 10px",
    borderRadius: "8px",
    border: "1px solid #3a2f27",
    background: "#191512",
    color: "#f2e9e1",
    fontSize: "13px",
    minWidth: "170px",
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
    margin: "0 0 14px 0",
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
  steps: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  step: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    fontSize: "13px",
    lineHeight: 1.5,
    color: "#e6d9cf",
  },
  stepNumber: {
    flexGrow: 0,
    flexShrink: 0,
    width: "22px",
    height: "22px",
    borderRadius: "999px",
    border: "1px solid #6f4a2c",
    color: "#d99355",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  split: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginTop: "20px",
  },
  block: {
    minWidth: 0,
  },
  subTitle: {
    margin: "0 0 8px",
    fontSize: "11px",
    letterSpacing: "1.4px",
    textTransform: "uppercase",
    color: "#a2938a",
  },
  plainList: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  skipItem: {
    padding: "6px 10px",
    borderRadius: "7px",
    background: "#201a16",
    fontSize: "12px",
    color: "#cbb8ac",
  },
  swapCard: {
    padding: "12px 14px",
    borderRadius: "9px",
    border: "1px solid #4a3527",
    background: "#241a13",
  },
  swapText: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.5,
    color: "#f0c9a8",
  },
} satisfies Record<string, CSSProperties>;
