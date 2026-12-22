"""Train email model (TF-IDF + Logistic Regression). Usage: python -m ml.train_email [--csv datasets/emails.csv]
CSV columns: subject,body,label (1=phishing)."""
import argparse, datetime, joblib, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from ml.email_text import clean
from ml.synthetic_data import make_emails
from ml.common import MODELS, evaluate, save_meta
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--csv"); a = ap.parse_args(); synthetic = not a.csv
    df = pd.read_csv(a.csv) if a.csv else make_emails()
    df = df.dropna(subset=["body","label"]).fillna({"subject": ""}).copy()
    df["text"] = [clean(s,b) for s,b in zip(df["subject"], df["body"])]
    n0 = len(df); df = df.drop_duplicates(subset="text"); dups = n0 - len(df)
    tr, te = train_test_split(df, test_size=0.25, random_state=42, stratify=df["label"])
    vec = TfidfVectorizer(ngram_range=(1,2), min_df=2, sublinear_tf=True).fit(tr["text"])   # fit on TRAIN only (no leakage)
    clf = LogisticRegression(max_iter=1000, class_weight="balanced").fit(vec.transform(tr["text"]), tr["label"])
    m = evaluate(te["label"], clf.predict(vec.transform(te["text"])))
    ver = "email-lr-" + datetime.date.today().isoformat() + ("-SYNTHETIC" if synthetic else "")
    MODELS.mkdir(exist_ok=True); joblib.dump(vec, MODELS/"email_vectorizer.joblib"); joblib.dump(clf, MODELS/"email_model.joblib")
    save_meta("email", {"version": ver, "synthetic_data": synthetic, "rows": len(df), "duplicates_removed": dups,
        "train_rows": len(tr), "test_rows": len(te), "metrics": m,
        "warning": "Synthetic template data: train/test share phrasing, so scores are optimistic and NOT real-world." if synthetic else "Evaluate on held-out real data."})
    print(ver, m)
if __name__ == "__main__": main()
