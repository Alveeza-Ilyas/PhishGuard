"""Train URL model. Usage: python -m ml.train_url [--csv datasets/urls.csv]  (columns: url,label; 1=phishing)"""
import argparse, datetime, joblib, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupShuffleSplit
from ml.url_features import vector, FEATURE_NAMES, registered_domain
from urllib.parse import urlparse
from ml.url_features import normalize
from ml.synthetic_data import make_urls
from ml.common import MODELS, DATA, evaluate, save_meta
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--csv"); a = ap.parse_args()
    synthetic = not a.csv
    df = pd.read_csv(a.csv) if a.csv else make_urls()
    df = df.dropna(subset=["url","label"]).copy(); df["url"] = df["url"].str.strip()
    n0 = len(df); df = df.drop_duplicates(subset="url"); dups = n0 - len(df)
    df["group"] = df["url"].map(lambda u: registered_domain((urlparse(normalize(u)).hostname or "")))
    # leakage prevention: all URLs of one registered domain land on the same side of the split
    tr, te = next(GroupShuffleSplit(1, test_size=0.25, random_state=42).split(df, df["label"], df["group"]))
    X = [vector(u) for u in df["url"]]; y = df["label"].values
    Xtr = [X[i] for i in tr]; Xte = [X[i] for i in te]
    clf = RandomForestClassifier(n_estimators=200, max_depth=12, random_state=42, class_weight="balanced").fit(Xtr, y[tr])
    m = evaluate(y[te], clf.predict(Xte))
    ver = "url-rf-" + datetime.date.today().isoformat() + ("-SYNTHETIC" if synthetic else "")
    MODELS.mkdir(exist_ok=True); joblib.dump(clf, MODELS/"url_model.joblib")
    save_meta("url", {"version": ver, "synthetic_data": synthetic, "rows": len(df), "duplicates_removed": dups,
        "train_rows": len(tr), "test_rows": len(te), "features": FEATURE_NAMES, "metrics": m,
        "warning": "Trained on synthetic template data; metrics do NOT represent real-world performance." if synthetic else "Evaluate on held-out real data."})
    print(ver, m)
if __name__ == "__main__": main()
