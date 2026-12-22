// Thresholds mirror the backend policy (ml/predict.py): 0-34 safe, 35-69 suspicious, 70-100 phishing.
export function riskLevel(score) { return score < 35 ? "safe" : score < 70 ? "suspicious" : "phishing"; }
export const LEVEL_STYLE = {
  safe: { label: "Safe / Low Risk", color: "#22c55e", cls: "bg-green-500/15 text-green-300 border-green-500/30" },
  suspicious: { label: "Suspicious / Medium Risk", color: "#f59e0b", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  phishing: { label: "Phishing / High Risk", color: "#ef4444", cls: "bg-red-500/15 text-red-300 border-red-500/30" },
};
export const fmtDate = (d) => (d ? new Date(d).toLocaleString() : "");
