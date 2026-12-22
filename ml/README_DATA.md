# Replacing synthetic data with real datasets
Current models use SYNTHETIC template data (see synthetic_data.py). Never quote their metrics as real-world results.
1. Obtain legitimately licensed data (e.g. PhishTank/OpenPhish feeds per their terms, Kaggle/UCI phishing sets, Enron or SpamAssassin corpora). Record source + licence in docs/.
2. URL CSV: columns `url,label` (1=phishing, 0=legitimate) -> `python -m ml.train_url --csv datasets/urls.csv`
3. Email CSV: columns `subject,body,label` -> `python -m ml.train_email --csv datasets/emails.csv`
Scripts dedupe, split by registered domain (URLs) / stratified (emails), fit TF-IDF on train only, and write models/*.joblib + *_meta.json.
