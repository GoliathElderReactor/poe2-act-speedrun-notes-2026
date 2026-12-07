import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, actLabel, errorText, fetchJson } from "../api";
import type { GemVendor } from "../types";

interface Props {
  acts: number[];
}

export default function GemVendorMap({ acts }: Props) {
  const [act, setAct] = useState(1);
  const [vendors, setVendors] = useState<GemVendor[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);

    fetchJson<GemVendor[]>(
      `${API_BASE}/api/gems?act=${act}`,
      controller.signal,
    )
      .then((data) => {
        setVendors(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorText(cause));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [act]);

  const gemCount = vendors.reduce(
    (total, vendor) => total + vendor.gems.length,
    0,
  );

  return (
    <section style={styles.section}>
      <div style={styles.controls}>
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
        <span style={styles.summary}>
          {loading
            ? "Loading the vendor map…"
            : `${vendors.length} vendors · ${gemCount} gems`}
        </span>
      </div>

      {error !== "" && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        {vendors.map((vendor) => (
          <article key={vendor.vendor_name} style={styles.card}>
            <header style={styles.cardHead}>
              <h2 style={styles.vendorName}>{vendor.vendor_name}</h2>
              <span style={styles.count}>{vendor.gems.length} gems</span>
            </header>

            <ul style={styles.gemList}>
              {vendor.gems.map((gem) => (
                <li key={gem} style={styles.gem}>
                  {gem}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {!loading && error === "" && vendors.length === 0 && (
        <p style={styles.muted}>No vendor rows for this act in the snapshot.</p>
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
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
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
  summary: {
    fontSize: "12px",
    color: "#a2938a",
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  },
  card: {
    padding: "18px 20px",
    borderRadius: "12px",
    border: "1px solid #2e2620",
    background: "#191512",
  },
  cardHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
    margin: "0 0 12px 0",
  },
  vendorName: {
    margin: 0,
    fontSize: "15px",
    color: "#f6ece4",
  },
  count: {
    fontSize: "11px",
    color: "#a2938a",
    whiteSpace: "nowrap",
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
    border: "1px solid #3a2f27",
    background: "#201a16",
    fontSize: "12px",
    color: "#e6d9cf",
  },
} satisfies Record<string, CSSProperties>;
