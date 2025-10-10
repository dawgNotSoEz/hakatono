
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import pickle
from typing import Any, Dict

import pandas as pd

# Optional imports (used only if available)
try:
    import numpy as np
except Exception:
    np = None

try:
    import shap
except Exception:
    shap = None


def _default_model_path() -> str:
    # default to repository-relative ml/fraud_detection_model.pkl
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    return os.environ.get("MODEL_PATH", os.path.join(repo_root, "ml", "fraud_detection_model.pkl"))


class PipelineWrapper:
    """Wrap a saved pipeline dict into a predictable object with predict_sample."""

    def __init__(self, data: Dict[str, Any]):
        # data may be a dict saved from training script
        self.model = data.get("model")
        self.scaler = data.get("scaler")
        self.feature_names = data.get("feature_names") or []
        self.label_encoders = data.get("label_encoders") or {}
        self.feature_defaults = data.get("feature_defaults") or {}
        self.scale_features = data.get("scale_features", True)

    def _prepare(self, sample: Dict[str, Any]):
        df = pd.DataFrame([sample])
        # apply label encoders if present
        for col, le in (self.label_encoders or {}).items():
            if col in df.columns:
                try:
                    df[col] = df[col].apply(lambda v: int(le.transform([v])[0]) if v in le.classes_ else -1)
                except Exception:
                    df[col] = df[col].astype(str).apply(lambda v: int(le.transform([v])[0]) if v in le.classes_ else -1)

        # ensure all expected features present
        for feat in self.feature_names:
            if feat not in df.columns:
                df[feat] = self.feature_defaults.get(feat, 0)

        df = df[self.feature_names] if self.feature_names else df

        # scaling if scaler available
        if self.scaler is not None and self.scale_features:
            try:
                numeric_cols = df.select_dtypes(include=["number"]).columns
                if len(numeric_cols) > 0:
                    df.loc[:, numeric_cols] = self.scaler.transform(df[numeric_cols])
            except Exception:
                pass

        return df

    def predict_sample(self, sample: Dict[str, Any]) -> Dict[str, Any]:
        df = self._prepare(sample)

        # Try predict_proba
        try:
            if hasattr(self.model, "predict_proba"):
                proba = self.model.predict_proba(df)[0]
                prob = float(proba[1]) if len(proba) > 1 else float(proba[0])
                label = int(prob >= 0.5)
            else:
                pred = self.model.predict(df)[0]
                if isinstance(pred, float) and 0.0 <= pred <= 1.0:
                    prob = float(pred)
                    label = int(prob >= 0.5)
                else:
                    label = int(pred)
                    prob = float(label)
        except Exception as e:
            raise RuntimeError(f"Model prediction failed: {e}")

        return {"prediction": int(label), "probability": float(prob)}


# Load model at startup
MODEL_PATH = _default_model_path()
pipeline = None
model_load_error = None
try:
    with open(MODEL_PATH, "rb") as f:
        loaded = pickle.load(f)
    if hasattr(loaded, "predict_sample"):
        pipeline = loaded
    elif isinstance(loaded, dict):
        pipeline = PipelineWrapper(loaded)
    else:
        # attempt to use as-is and hope it exposes predict/predict_proba
        pipeline = loaded
except Exception as e:
    pipeline = None
    model_load_error = str(e)


app = FastAPI(title="Fraud Detection API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    if pipeline is None:
        return {"ok": False, "model_loaded": False, "error": model_load_error}
    return {"ok": True, "model_loaded": True}


@app.get("/")
def root():
    return {"message": "Fraud Detection API - backend"}


@app.post("/predict")
def predict(data: Dict[str, Any]):
    if pipeline is None:
        raise HTTPException(status_code=503, detail={"error": "model not loaded", "reason": model_load_error})
    try:
        result = None
        if hasattr(pipeline, "predict_sample"):
            result = pipeline.predict_sample(data)
        else:
            # try direct predict
            df = pd.DataFrame([data])
            if hasattr(pipeline, "predict_proba"):
                prob = pipeline.predict_proba(df)[0]
                result = {"prediction": int(prob[1] >= 0.5), "probability": float(prob[1])}
            else:
                pred = pipeline.predict(df)[0]
                result = {"prediction": int(pred), "probability": float(pred) if isinstance(pred, float) else float(int(pred))}

        # Optionally compute a small SHAP-style explanation if shap is available and pipeline exposes model
        explanation = None
        try:
            if shap is not None and hasattr(pipeline, "model") and pipeline.model is not None:
                explainer = shap.TreeExplainer(pipeline.model)
                df = pd.DataFrame([data])
                shap_values = explainer.shap_values(df)
                # return top 3 absolute contributors if possible
                import numpy as _np
                abs_vals = _np.abs(shap_values[0]) if _np.ndim(shap_values) > 1 else _np.abs(shap_values)
                idxs = _np.argsort(abs_vals)[::-1][:3]
                explanation = []
                for i in idxs:
                    fname = pipeline.feature_names[i] if getattr(pipeline, "feature_names", None) else str(i)
                    impact = float(shap_values[0, i]) if _np.ndim(shap_values) > 1 else float(shap_values[i])
                    explanation.append({"feature": fname, "impact": impact})
        except Exception:
            explanation = None

        return {"fraud_probability": result.get("probability"), "is_fraud": bool(result.get("prediction")), "explanation_shap": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {e}")

