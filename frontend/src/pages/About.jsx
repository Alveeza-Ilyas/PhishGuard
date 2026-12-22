import { Title } from '../components/ui'
export default function About() {
  return <div className="mx-auto max-w-3xl space-y-4"><Title sub="PhishGuard — AI-Based Phishing URL & Email Detection System">About Us</Title>
    <div className="card space-y-3 text-sm leading-relaxed"><p>PhishGuard is a university Information Security project that detects phishing links and emails using trained machine-learning models, a FastAPI backend and a React interface.</p>
      <p><b className="text-white">URL model:</b> Random Forest on numeric features (length, subdomains, IP hosts, keywords, look-alike patterns…). <b className="text-white">Email model:</b> TF-IDF with Logistic Regression.</p>
      <p><b className="text-white">Honest limits:</b> the bundled models are trained on clearly labelled synthetic development data. Their metrics are not real-world performance. Replace the data with licensed real datasets (see docs) before relying on results.</p>
      <p>Predictions are automated estimates and never a 100% guarantee.</p></div></div>
}
