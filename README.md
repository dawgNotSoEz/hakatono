# Hakatono — Hybrid Fraud Detection

This repository contains the backend for a hybrid fraud detection system that combines a machine learning classifier (XGBoost) with optional human-level explanation using a large language model. The project was created for a social impact hackathon and is organized to separate backend and frontend development. The backend is ready to run; the frontend is planned and a placeholder section is included below.

Contents
--------
- api/: FastAPI backend and related server code
- ml/: trained model, prediction utilities, and visualizations
- data/: dataset generator and sample dataset
- README.md: this file

Shared Drive
------------
A copy of larger artifacts and exports (datasets, model checkpoints, notebooks) is available in the shared Google Drive folder:

https://drive.google.com/drive/folders/1mmd3RjXP3qIz9e_bA-SbvTmIX_26_oql?usp=sharing


Overview
--------
Hakatono aims to detect suspicious or fraudulent loan / application submissions using a two-layer approach:

- Model layer: a supervised classifier (XGBoost) that predicts a fraud probability and label.
- Explanation layer: SHAP is used to provide per-sample feature importance. Optionally, a large language model (Gemini or other) can provide a human-readable summary when a sample is flagged.

The current push contains the backend only. The backend exposes a small HTTP API to accept a sample (JSON) and return a fraud probability, binary verdict, SHAP explanation and (when available) an LLM analysis.

ML artifacts and images
----------------------
The `ml/` folder contains the trained model and several visualizations used during development. They are referenced below to help reviewers and future maintainers understand model behavior.

Images (located in `ml/`):

- `feature_distributions.png` — Distribution plots showing feature distributions for fraudulent vs legitimate samples.
- `shap_force_sample.png` — A SHAP force plot for an individual sample (illustrates feature contributions).
- `shap_summary_bar.png` — SHAP summary (bar) showing overall feature importance.
- `shap_summary_beeswarm.png` — SHAP beeswarm plot showing feature impact distribution.

Below are inline references to these images with a short explanation. When viewing this repository on GitHub, these images will render automatically if they are present at the specified paths.

Feature distributions

![Feature distributions](ml/feature_distributions.png)

This plot compares the distribution of important numeric features across fraud and non-fraud classes. Use this to check for separability and feature skew.

SHAP visualizations

SHAP provides interpretable explanations for individual predictions and global feature importance.

Individual explanation (force plot):

![SHAP force plot for a sample](ml/shap_force_sample.png)

Global explanations (summary plots):

![SHAP summary bar plot](ml/shap_summary_bar.png)

![SHAP summary beeswarm plot](ml/shap_summary_beeswarm.png)

Backend (what's included)
-------------------------
The `api/` folder contains a FastAPI application. Key points:

- `api/main.py` implements a FastAPI app with these routes:
	- `GET /` — health / welcome message
	- `POST /predict` — accepts a JSON object representing a single application and returns prediction, SHAP explanation, and optional LLM analysis when fraud is detected
- The backend expects a serialized pipeline (pickle) with the following keys: `model`, `scaler`, `feature_names`, `label_encoders`, `feature_defaults`, `scale_features`, and `model_type`.

Quick start — run the backend locally
-------------------------------------
Follow these steps on Windows (PowerShell). Adjust paths if you keep the model or virtual environment elsewhere.

1. Create and activate a virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies

```powershell
pip install -r requirements.txt
```

3. Place the trained model

Ensure the trained pipeline file `fraud_detection_model.pkl` exists in `ml/` or update the path used by the API. The API's current code references a path that may be set for a cloud environment; modify `api/main.py` to point to `ml/fraud_detection_model.pkl` if necessary.

4. Run the FastAPI app

```powershell
# from repository root
cd api
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

If everything loads correctly, the root endpoint should respond at http://localhost:8000/ with a simple JSON message.

Example request
---------------
Example POST request to `/predict` (JSON body):

{
	"loan_amount": 150000,
	"age": 22,
	"typing_speed_wpm": 30,
	"form_completion_time_sec": 45,
	"copy_paste_count": 0,
	"document_quality": 0.9
}

The response will include the probability, binary fraud label, a small SHAP-backed explanation and an optional LLM analysis text block when the sample is flagged.

Notes about environment-specific code
------------------------------------
- `api/main.py` contains some development artifacts that reference Google Colab integration and a cloud LLM key store. Those blocks are optional — if you don't intend to use the LLM analysis, the API will still run if you comment out the Gemini configuration lines and ensure the model is loadable from `ml/`.

Frontend (placeholder)
----------------------
The frontend is planned but not included in this push. The intended layout is:

- `frontend/` — Single-page application (React or simple HTML/JS) that allows:
	- single-sample form submission to `/predict`
	- visualization of returned SHAP explanations
	- display of model probability and optional LLM explanation

For now, use curl or an API client (Postman, HTTPie) to interact with the backend. When the frontend is added, it should be put in `frontend/` and include instructions on how to configure the base API URL (for local dev: http://localhost:8000).

Security and deployment notes
----------------------------
- This backend currently allows CORS from any origin for ease of development. Restrict CORS in production.
- Store LLM API keys in environment variables or a secrets manager. Do not commit secrets to the repo.
- The model pipeline is loaded from disk at startup; consider adding a healthcheck endpoint that verifies model readiness.

Testing and validation
----------------------
- `ml/predict.py` contains a CLI utility for running predictions and batch processing. Use it to validate the model locally before exposing to the API.

Next steps
----------
- Add a dedicated `frontend/` client connected to the backend.
- Harden the API: add input validation with Pydantic models, better error handling, and rate-limiting.
- Add unit tests for the API and CI integration.

Contributing
------------
Contributions are welcome. Open an issue or pull request describing your change. For larger features (frontend, deployment), create an issue first so we can discuss design and scope.

License
-------
This project does not include a license file. Add an open-source license (for example MIT) if you intend to share this project publicly.

