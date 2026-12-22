import json, pathlib
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
ROOT = pathlib.Path(__file__).resolve().parent.parent
MODELS = ROOT / "models"; DATA = ROOT / "datasets"
def evaluate(y_true, y_pred):
    return {"accuracy": round(accuracy_score(y_true,y_pred),4), "precision": round(precision_score(y_true,y_pred,zero_division=0),4),
            "recall": round(recall_score(y_true,y_pred,zero_division=0),4), "f1": round(f1_score(y_true,y_pred,zero_division=0),4),
            "confusion_matrix": confusion_matrix(y_true,y_pred).tolist()}
def save_meta(name, meta): MODELS.mkdir(exist_ok=True); (MODELS/f"{name}_meta.json").write_text(json.dumps(meta, indent=2))
