#!/usr/bin/env python3
"""
Fraud Detection Prediction Script
=================================
Use pre-trained model for predictions without retraining.

Usage:
    # Single prediction
    python predict.py --sample '{"loan_amount": 150000, "age": 22, ...}'
    
    # Batch predictions from CSV
    python predict.py --input data.csv --output predictions.csv
    
    # Process all CSVs in a folder
    python predict.py --input /path/to/csv_folder --output /path/to/output_folder
    
    # Interactive mode
    python predict.py --interactive
"""

import argparse
import csv
import glob
import json
import os
import random
import shutil
import sys
import tempfile
import threading
import time
from pathlib import Path

import numpy as np
import pandas as pd
import pickle

# Optional XGBoost import (if available)
try:
    import xgboost as xgb  # type: ignore
except Exception:
    xgb = None


MODEL_PATH = r"/content/fraud_detection_model.pkl"
CHUNK_SIZE_DEFAULT = 10000


class FraudPredictor:
    def __init__(self, model_path=MODEL_PATH):
        """Load the trained model pipeline and metadata."""
        print(f"🔄 Loading model from '{model_path}'...")
        try:
            with open(model_path, 'rb') as f:
                pipeline_data = pickle.load(f)
        except FileNotFoundError:
            print(f"❌ Error: Model file '{model_path}' not found!")
            sys.exit(1)
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            sys.exit(1)

        # Required pieces (best-effort)
        self.model = pipeline_data.get('model')
        self.scaler = pipeline_data.get('scaler')
        self.feature_names = pipeline_data.get('feature_names', [])
        self.label_encoders = pipeline_data.get('label_encoders', {}) or {}
        self.feature_defaults = pipeline_data.get('feature_defaults', {}) or {}
        self.scale_features = pipeline_data.get('scale_features', []) or []
        self.model_type = pipeline_data.get('model_type', None)

        # Convenience checks
        self.has_predict_proba = hasattr(self.model, "predict_proba")
        self.is_xgb = False
        try:
            if xgb is not None and ("xgboost" in str(type(self.model)).lower() or hasattr(self.model, "get_booster")):
                self.is_xgb = True
        except Exception:
            self.is_xgb = False

        print("✅ Model loaded successfully!")
        print(f"   Features expected: {len(self.feature_names)}")
        print(f"   Model type: {self.model_type or type(self.model)}")
        if self.is_xgb:
            print("   XGBoost detected (best-effort GPU config attempted).")

        # Try best-effort XGBoost config
        try:
            if self.is_xgb and hasattr(self.model, "get_booster"):
                booster = self.model.get_booster()
                try:
                    booster.set_param({'predictor': 'gpu_predictor', 'tree_method': 'gpu_hist', 'gpu_id': 0})
                    print("⚡️ Configured XGBoost booster to use GPU (if available).")
                except Exception:
                    pass
        except Exception:
            pass

    def preprocess(self, df):
        """Preprocess incoming data to match model input."""
        import numpy as np
        import pandas as pd

        # Handle categorical encoding
        for col, le in self.label_encoders.items():
            enc_col = col + '_encoded'
            if col in df.columns:
                try:
                    df[enc_col] = le.transform(df[col].astype(str))
                except Exception:
                    # Unseen category fallback
                    df[enc_col] = self.feature_defaults.get(enc_col, 0)
                df = df.drop(columns=[col])

        # Fill missing features
        for feat in self.feature_names:
            if feat not in df.columns:
                df[feat] = self.feature_defaults.get(feat, 0)

        # Reorder columns
        df = df[self.feature_names]

        # ✅ Safe scaling: handle both bool and list types
        if self.scaler is not None:
            if isinstance(self.scale_features, bool):
                if self.scale_features:
                    numeric_cols = df.select_dtypes(include=[np.number]).columns
                    df[numeric_cols] = self.scaler.transform(df[numeric_cols])
            elif isinstance(self.scale_features, (list, tuple)):
                df[self.scale_features] = self.scaler.transform(df[self.scale_features])
            else:
                print(f"⚠️ Unknown scale_features type: {type(self.scale_features)} (skipping scaling)")

        return df


    def predict_single(self, sample_data: dict) -> dict:
        """
        Predict for a single sample (dictionary).
        Returns detailed verdict and probabilities where available.
        """
        sample_df = pd.DataFrame([sample_data])
        processed = self.preprocess(sample_df)

        # If model has predict_proba -> get probabilities
        try:
            if self.has_predict_proba:
                proba = self.model.predict_proba(processed)[0]
                prob_fraud = float(proba[1])
                label = int(proba[1] >= 0.5)
            elif self.is_xgb and xgb is not None:
                # try DMatrix
                dmat = xgb.DMatrix(processed, enable_categorical=True)
                pred = self.model.predict(dmat)
                # xgboost often returns float probabilities for binary
                prob_fraud = float(pred[0]) if np.ndim(pred) == 1 else float(pred[0][1])
                label = int(prob_fraud >= 0.5)
            else:
                pred = self.model.predict(processed)[0]
                # If prediction looks like probability -> cast
                if isinstance(pred, float) or (isinstance(pred, (np.floating,)) and 0.0 <= pred <= 1.0):
                    prob_fraud = float(pred)
                    label = int(pred >= 0.5)
                else:
                    label = int(pred)
                    prob_fraud = float(label)  # fallback: label as probability
        except Exception as e:
            raise RuntimeError(f"Prediction failed: {e}")

        return {
            'prediction': label,
            'is_fraud': bool(label),
            'probability_fraud': prob_fraud,
            'probability_legitimate': 1.0 - prob_fraud,
            'confidence': max(prob_fraud, 1 - prob_fraud),
            'verdict': '🚨 FRAUDULENT' if label == 1 else '✅ LEGITIMATE'
        }

    def predict_batch(self, input_path: str, output_path: str = None, chunk_size: int = CHUNK_SIZE_DEFAULT, threshold: float = 0.5):
        """
        Batch prediction that supports:
          - single CSV input
          - directory of CSV files (processes all *.csv inside)

        Real-time ETA and files-processed counter updates every second.
        """
        # Resolve inputs
        input_path = str(input_path)
        if os.path.isdir(input_path):
            input_files = sorted(glob.glob(os.path.join(input_path, "*.csv")))
            if not input_files:
                print(f"❌ No CSV files found in directory '{input_path}'.")
                return
            # Determine output dir
            if output_path:
                out_dir = str(output_path)
            else:
                out_dir = os.path.join(input_path, "predictions")
            os.makedirs(out_dir, exist_ok=True)
            multiple_files = True
        elif os.path.isfile(input_path):
            input_files = [input_path]
            multiple_files = False
            # If output_path not given, default to same directory with prefix
            if output_path:
                out_dir = None  # single file mode will use full file path
            else:
                out_dir = None
        else:
            print(f"❌ Input path not found: {input_path}")
            return

        # Prepare list of (input_file, output_file) pairs
        job_list = []
        for infile in input_files:
            if multiple_files:
                dest_dir = out_dir
                out_name = f"predictions_{os.path.basename(infile)}"
                outfile = os.path.join(dest_dir, out_name)
            else:
                # single-file mode with optional output_path
                if output_path:
                    outfile = output_path
                else:
                    base = Path(infile).parent
                    outfile = str(base / f"predictions_{Path(infile).stem}.csv")
            job_list.append((infile, outfile))

        # Compute total rows globally (for ETA)
        total_rows_global = 0
        file_row_counts = {}
        for infile, _ in job_list:
            try:
                # Count lines efficiently
                with open(infile, 'r', encoding='utf-8', errors='ignore') as f:
                    count = sum(1 for _ in f) - 1
                    count = max(0, count)
            except Exception:
                count = 0
            file_row_counts[infile] = count
            total_rows_global += count

        print(f"📦 Jobs queued: {len(job_list)} file(s). Total rows: {total_rows_global:,}")

        # Shared progress state
        start_time = time.time()
        lock = threading.Lock()
        processed_rows_global = 0
        processed_files = 0
        total_files = len(job_list)
        stop_flag = False

        # Current file tracking (for per-file ETA)
        current = {
            'name': None,
            'total': 0,
            'processed': 0,
            'start_time': None
        }

        def progress_updater():
            """Background thread: refresh ETA and progress every second."""
            while True:
                with lock:
                    if stop_flag:
                        break
                    elapsed = time.time() - start_time
                    overall_speed = (processed_rows_global / elapsed) if elapsed > 0 else 0.0
                    remaining_rows = max(0, total_rows_global - processed_rows_global)
                    overall_eta = (remaining_rows / overall_speed) if overall_speed > 0 else float('inf')
                    overall_pct = (processed_rows_global / total_rows_global * 100) if total_rows_global > 0 else 0.0

                    # Per-file stats
                    fname = current['name'] or ""
                    f_total = current['total']
                    f_proc = current['processed']
                    f_elapsed = (time.time() - current['start_time']) if current['start_time'] else 0.0
                    f_speed = (f_proc / f_elapsed) if f_elapsed > 0 else 0.0
                    f_remaining = max(0, f_total - f_proc)
                    f_eta = (f_remaining / f_speed) if f_speed > 0 else float('inf')
                    files_info = f"{processed_files}/{total_files}"

                    # Compose progress bar strings
                    def bar(pct, length=30):
                        filled = int(round(length * pct / 100))
                        return "█" * filled + "-" * (length - filled)

                    overall_bar = bar(overall_pct)
                    file_pct = (f_proc / f_total * 100) if f_total > 0 else 0.0
                    file_bar = bar(file_pct, length=20)

                    # Pretty print (single-line live)
                    sys.stdout.write(
                        "\r"
                        f"Files: {files_info} | "
                        f"Overall: |{overall_bar}| {overall_pct:6.2f}% ({processed_rows_global:,}/{total_rows_global:,}) | ETA: {overall_eta:7.1f}s | Elapsed: {elapsed:7.1f}s || "
                        f"Current: {os.path.basename(fname)[:30]:30} | |{file_bar}| {file_pct:6.2f}% ({f_proc:,}/{f_total:,}) | ETA: {f_eta:6.1f}s"
                    )
                    sys.stdout.flush()
                time.sleep(1)

        # Start progress thread
        thread = threading.Thread(target=progress_updater, daemon=True)
        thread.start()

        # Process files sequentially
        try:
            for infile, outfile in job_list:
                with lock:
                    current['name'] = infile
                    current['total'] = file_row_counts.get(infile, 0)
                    current['processed'] = 0
                    current['start_time'] = time.time()

                # Ensure output directory exists
                os.makedirs(os.path.dirname(outfile) or ".", exist_ok=True)
                # If output file exists already, remove to avoid appending duplicates
                if os.path.exists(outfile):
                    try:
                        os.remove(outfile)
                    except Exception:
                        pass

                first_chunk_write = True
                chunk_idx = 0

                # If file has zero rows, just touch an empty output
                if current['total'] == 0:
                    # Create empty CSV with header: original header + fraud columns
                    try:
                        # Attempt to copy header
                        with open(infile, 'r', encoding='utf-8', errors='ignore') as f_in:
                            header_line = f_in.readline().strip()
                            header = header_line.split(",") if header_line else []
                    except Exception:
                        header = []
                    out_header = header + ['fraud_probability', 'fraud_label']
                    with open(outfile, 'w', newline='', encoding='utf-8') as f_out:
                        f_out.write(",".join(out_header) + "\n")
                    with lock:
                        processed_files += 1
                    continue

                # Stream read in chunks
                for chunk in pd.read_csv(infile, chunksize=chunk_size):
                    chunk_idx += 1
                    chunk_start_time = time.time()

                    # Preprocess chunk (align features)
                    try:
                        processed_chunk = self.preprocess(chunk)
                    except Exception as e:
                        print(f"\n❌ Preprocess failed for chunk {chunk_idx} of {infile}: {e}")
                        raise

                    # Predict
                    prob_fraud = None
                    label = None
                    try:
                        # sklearn-like estimators
                        if self.has_predict_proba:
                            proba = self.model.predict_proba(processed_chunk)
                            # Ensure shape (n,2)
                            if proba.ndim == 2 and proba.shape[1] >= 2:
                                prob_fraud = proba[:, 1]
                            else:
                                # fallback if predict_proba returns single-dim
                                prob_fraud = proba.ravel()
                            label = (prob_fraud >= threshold).astype(int)
                        elif self.is_xgb and xgb is not None:
                            # Try to create DMatrix (works for Booster or wrapper)
                            try:
                                dmat = xgb.DMatrix(processed_chunk, enable_categorical=True)
                                pred = self.model.predict(dmat)
                            except Exception:
                                # wrapper friendly fallback: pass dataframe directly
                                pred = self.model.predict(processed_chunk)
                            pred = np.array(pred)
                            # pred can be (n,) probabilities or (n,2) logits/probs
                            if pred.ndim == 2 and pred.shape[1] >= 2:
                                prob_fraud = pred[:, 1]
                            else:
                                prob_fraud = pred.ravel()
                            label = (prob_fraud >= threshold).astype(int)
                        else:
                            # Generic fallback: call predict, maybe returns labels or probabilities
                            pred = self.model.predict(processed_chunk)
                            pred = np.array(pred)
                            if pred.dtype.kind == 'f' and pred.max() <= 1.0:
                                prob_fraud = pred.ravel()
                                label = (prob_fraud >= threshold).astype(int)
                            else:
                                label = pred.astype(int)
                                prob_fraud = np.where(label == 1, 1.0, 0.0)
                    except Exception as e:
                        print(f"\n❌ Prediction error in chunk {chunk_idx} of {infile}: {e}")
                        raise

                    # Attach results to original chunk (not processed_chunk) to preserve original columns
                    chunk['fraud_probability'] = np.array(prob_fraud).astype(float) if prob_fraud is not None else np.nan
                    chunk['fraud_label'] = np.array(label).astype(int)

                    # Write chunk to CSV (append mode). Write header only for first chunk.
                    try:
                        chunk.to_csv(outfile, mode='a', header=first_chunk_write, index=False)
                    except Exception as e:
                        print(f"\n❌ Failed to write predictions to '{outfile}': {e}")
                        raise

                    first_chunk_write = False

                    # Update counters
                    with lock:
                        processed_rows_global += len(chunk)
                        current['processed'] += len(chunk)

                    chunk_elapsed = time.time() - chunk_start_time
                    # Print a small per-chunk line to separate chunk completions (keeps log)
                    sys.stdout.write(f"\n📦 {os.path.basename(infile)} - chunk {chunk_idx} ({len(chunk)} rows) in {chunk_elapsed:.2f}s\n")
                    sys.stdout.flush()

                # Completed one file
                with lock:
                    processed_files += 1
                    # reset current file info in next loop

                sys.stdout.write(f"\n✅ File complete: {infile} -> {outfile} ({file_row_counts.get(infile, 0):,} rows)\n")
                sys.stdout.flush()
                # === Optional Evaluation if 'actual' column exists ===
                try:
                  df_out = pd.read_csv(outfile)
                  if 'actual' in df_out.columns and 'fraud_label' in df_out.columns:
                      from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score

                      y_true = df_out['actual'].astype(int)
                      y_pred = df_out['fraud_label'].astype(int)

                      # Confusion matrix
                      tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()

                      # Metrics
                      acc = accuracy_score(y_true, y_pred)
                      precision = precision_score(y_true, y_pred, zero_division=0)
                      recall = recall_score(y_true, y_pred, zero_division=0)
                      f1 = f1_score(y_true, y_pred, zero_division=0)

                      # Build metrics table
                      metrics_table = pd.DataFrame([
                          ['Accuracy', acc],
                          ['Precision', precision],
                          ['Recall', recall],
                          ['F1 Score', f1],
                          ['True Positives', tp],
                          ['False Positives', fp],
                          ['False Negatives', fn],
                          ['True Negatives', tn]
                      ], columns=['Metric', 'Value'])

                      print("\n📊 Evaluation Metrics Table")
                      print("="*50)
                      print(metrics_table.to_string(index=False, float_format="{:.4f}".format))
                      print("="*50 + "\n")

                      # Optional: save per-file metrics CSV
                      metrics_csv = os.path.join(os.path.dirname(outfile), f"metrics_{os.path.basename(outfile)}")
                      metrics_table.to_csv(metrics_csv, index=False)
                      print(f"📄 Metrics table saved to: {metrics_csv}\n")
                  else:
                      print("⚠️ Skipping evaluation — 'actual' column not found.")
                except Exception as e:
                   print(f"⚠️ Could not compute evaluation metrics: {e}")



            # All jobs done
            with lock:
                stop_flag = True
        except KeyboardInterrupt:
            with lock:
                stop_flag = True
            print("\n\n🛑 Interrupted by user. Shutting down gracefully...")
        except Exception as e:
            with lock:
                stop_flag = True
            print(f"\n\n❌ Fatal error during batch processing: {e}")
            raise
        finally:
            # Ensure thread stops
            with lock:
                stop_flag = True
            thread.join(timeout=5)
            total_elapsed = time.time() - start_time
            print(f"\n\n🏁 Batch run complete. Processed rows: {processed_rows_global:,} in {total_elapsed:.1f}s. Files processed: {processed_files}/{total_files}")

    def interactive_mode(self):
        """Interactive shell for single-sample predictions."""
        print("\n" + "=" * 60)
        print("🎮 INTERACTIVE PREDICTION MODE")
        print("=" * 60)
        print("Enter sample as JSON (single line). Type 'quit' to exit.")
        print("Tip: omit features and defaults will be used.\n")

        while True:
            try:
                user_input = input("JSON sample> ").strip()
            except (KeyboardInterrupt, EOFError):
                print("\n👋 Exiting interactive mode.")
                break
            if not user_input:
                continue
            if user_input.lower() in ('quit', 'exit'):
                print("👋 Exiting interactive mode.")
                break
            try:
                sample = json.loads(user_input)
            except json.JSONDecodeError:
                print("❌ Invalid JSON. Please provide a valid JSON object.")
                continue
            try:
                res = self.predict_single(sample)
                print("\n" + "-" * 60)
                print(f"VERDICT: {res['verdict']}")
                print(f"Fraud Probability : {res['probability_fraud']:.2%}")
                print(f"Legit Probability : {res['probability_legitimate']:.2%}")
                print(f"Confidence        : {res['confidence']:.2%}")
                print("-" * 60 + "\n")
            except Exception as e:
                print(f"❌ Prediction failed: {e}")


def main():
    parser = argparse.ArgumentParser(
        description="Fraud Detection Prediction using a pre-trained model",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Single prediction from JSON
  python predict.py --sample '{"loan_amount": 150000, "age": 22, "typing_speed_wpm": 45, "institution": "IIT Delhi"}'
  
  # Batch predictions
  python predict.py --input test_data.csv --output predictions.csv
  
  # Process all CSVs in folder
  python predict.py --input /path/to/csv_folder --output /path/to/output_folder
  
  # Interactive mode
  python predict.py --interactive
"""
    )

    parser.add_argument('--sample', type=str, help='JSON string with sample data')
    parser.add_argument('--input', type=str, help='Input CSV file or directory for batch predictions')
    parser.add_argument('--output', type=str, help='Output CSV file (single) or output directory (for folder input)')
    parser.add_argument('--interactive', '-i', action='store_true', help='Interactive mode')
    parser.add_argument('--sample-size', type=int, default=10000, help='Sample rows to use for prediction (if not --full)')
    parser.add_argument('--sample-seed', type=int, default=42, help='Seed for random sampling')
    parser.add_argument('--full', action='store_true', help='Process the entire input (no sampling)')
    parser.add_argument('--model', type=str, default=MODEL_PATH, help='Path to the pickled model file')
    parser.add_argument('--chunk-size', type=int, default=CHUNK_SIZE_DEFAULT, help='Chunk size for CSV streaming')

    args = parser.parse_args()

    predictor = FraudPredictor(args.model)

    # Single sample prediction
    if args.sample:
        try:
            sample_data = json.loads(args.sample)
        except json.JSONDecodeError:
            print("❌ Invalid JSON for --sample")
            sys.exit(1)
        try:
            result = predictor.predict_single(sample_data)
            print("\n" + "=" * 60)
            print("🔮 PREDICTION RESULT")
            print("=" * 60)
            print(f"Verdict: {result['verdict']}")
            print(f"Fraud Probability: {result['probability_fraud']:.2%}")
            print(f"Legitimate Probability: {result['probability_legitimate']:.2%}")
            print(f"Confidence: {result['confidence']:.2%}")
            sys.exit(0)
        except Exception as e:
            print(f"❌ Prediction failed: {e}")
            sys.exit(1)

    # Interactive mode
    if args.interactive:
        predictor.interactive_mode()
        sys.exit(0)

    # Batch mode
    if args.input:
        input_path = args.input
        output_path = args.output

        # If not processing full file and input is a file, produce a sampled temporary CSV
        if (not args.full) and os.path.isfile(input_path):
            sample_size = args.sample_size
            seed = args.sample_seed
            print(f"🧾 Creating a random sample of up to {sample_size:,} rows from '{input_path}' (seed={seed})...")
            random.seed(seed)
            reservoir = []
            try:
                with open(input_path, 'r', newline='', encoding='utf-8', errors='ignore') as csvfile:
                    reader = csv.reader(csvfile)
                    header = next(reader, None)
                    for i, row in enumerate(reader, start=1):
                        if i <= sample_size:
                            reservoir.append(row)
                        else:
                            j = random.randint(1, i)
                            if j <= sample_size:
                                reservoir[j - 1] = row

                # write reservoir to a temporary sampled CSV
                sampled_fd, sampled_path = tempfile.mkstemp(prefix='sampled_', suffix='.csv', dir=str(Path(input_path).parent))
                os.close(sampled_fd)
                with open(sampled_path, 'w', newline='', encoding='utf-8') as outcsv:
                    writer = csv.writer(outcsv)
                    if header:
                        writer.writerow(header)
                    writer.writerows(reservoir)

                print(f"✅ Sample written to '{sampled_path}' ({len(reservoir):,} rows). Running predictions...")
                predictor.predict_batch(sampled_path, output_path, chunk_size=args.chunk_size)
                # cleanup sampled file
                try:
                    os.remove(sampled_path)
                except Exception:
                    pass
                sys.exit(0)
            except Exception as e:
                print(f"❌ Sampling error: {e}")
                sys.exit(1)
        else:
            # Process entire file (or directory)
            predictor.predict_batch(input_path, output_path, chunk_size=args.chunk_size)
            sys.exit(0)

    # No args -> help
    parser.print_help()
    print("\n💡 Quick start: python predict.py --interactive")


if __name__ == "__main__":
    main()
"""
Student Loan Application — Synthetic Dataset Generator

Creates a 100k-row dataset of student loan applications suitable for a fraud-detection
task. Features mirror common web/application telemetry and document quality signals:

- Numerical: loan_amount, age, typing_speed_wpm, error_rate_percent, hesitation_time_ms,
  form_completion_time_sec, copy_paste_count, ocr_confidence, document_quality
- Categorical: institution, degree_level
- Boolean: used_scholarship, previous_default
- Target: is_fraud (0 = legit, 1 = fraud) — balanced ~50/50

The generator intentionally adds overlap and noise so fraud is not trivially separable.
Only uses numpy and pandas.
"""

import numpy as np
import pandas as pd
import sys
from datetime import datetime

# Reproducible
RANDOM_SEED = 42
np.random.seed(RANDOM_SEED)

TOTAL_ROWS = 10000000

def print_progress(current, total, start_time=None, prefix='Progress'):
    """Print real-time progress bar with percentage and ETA."""
    percent = 100 * (current / float(total))
    filled = int(50 * current // total)
    bar = '█' * filled + '░' * (50 - filled)
    
    # Calculate ETA if start_time provided
    eta_str = ''
    if start_time:
        elapsed = (datetime.now() - start_time).total_seconds()
        if current > 0:
            rate = current / elapsed
            remaining = (total - current) / rate
            eta_str = f' | ETA: {int(remaining//60)}m {int(remaining%60)}s'
    
    sys.stdout.write(f'\r{prefix}: |{bar}| {percent:.1f}% ({current:,}/{total:,}){eta_str}')
    sys.stdout.flush()
    
    if current >= total:
        print()  # New line when complete


def generate_target(n_rows):
    # Balanced classes (50/50)
    print(f'\n📊 Generating target labels for {n_rows:,} rows...')
    labels = np.array([1] * (n_rows // 2) + [0] * (n_rows - n_rows // 2))
    np.random.shuffle(labels)
    print('✅ Target labels generated')
    return labels


def generate_numeric_features(n_rows, labels):
    """Generate numeric features relevant to student loan applications.

    Features are drawn from realistic distributions and slightly correlated with fraud.
    Fraud cases are more likely to have extreme/odd patterns but overlap is enforced.
    """
    print('\n📈 Generating numeric features...')
    # Loan amount (students: modest loans, but some larger)
    loan_base = np.random.lognormal(mean=11.5, sigma=0.6, size=n_rows)  # skewed
    loan_amount = np.clip(loan_base, 5000, 800000).round(2)

    # Age: typical student applicant distribution (18-35 primary)
    age = np.clip(np.random.normal(24, 4, n_rows), 17, 70).astype(int)

    # Typing speed WPM: narrow gap, high variance (some fraud slow, some legit fast)
    typing = np.random.normal(45, 15, n_rows)  # increased std from 10 to 15
    typing += labels * np.random.normal(5, 8, n_rows)  # reduced mean shift from 10 to 5, increased std
    typing = np.clip(typing, 15, 140).round(1)

    # Error rate percent: narrow gap, add noise (bots can spoof human-like errors)
    error_rate = np.random.normal(8, 5, n_rows)  # increased std from 4 to 5
    error_rate -= labels * np.random.normal(1.5, 3, n_rows)  # reduced shift from 3 to 1.5, increased std
    error_rate = np.clip(error_rate, 0.1, 40).round(2)

    # Hesitation time ms: narrow gap, high variance (some bots add artificial pauses)
    hesitation = np.random.normal(2300, 1100, n_rows)  # increased std from 900 to 1100
    hesitation -= labels * np.random.normal(700, 1000, n_rows)  # reduced shift from 1200 to 700, increased std
    hesitation = np.clip(hesitation, 50, 12000).astype(int)

    # Form completion time sec: narrow gap, high variance (some legit users rush, fraud can fake slowness)
    completion = np.random.normal(600, 280, n_rows)  # increased std from 220 to 280
    completion -= labels * np.random.normal(120, 200, n_rows)  # reduced shift from 220 to 120, increased std
    completion = np.clip(completion, 60, 3600).astype(int)

    # Copy-paste count: narrow gap (legit users copy too, fraud can type manually)
    copy_base = np.random.poisson(1.5, n_rows)  # increased legit mean from 1 to 1.5
    copy_base = copy_base + (labels * np.random.poisson(1.8, n_rows))  # reduced fraud boost from 3 to 1.8
    # Add more variance: some legit users copy a lot, some fraud type manually
    copy_base = copy_base + np.random.choice([0, 1, 2, 3], size=n_rows, p=[0.7, 0.15, 0.1, 0.05])
    copy_paste_count = np.clip(copy_base, 0, 50).astype(int)

    # OCR confidence and document quality: narrow gap, high variance (fraud can use high-quality scans, legit can have poor scans)
    ocr = np.random.normal(0.88, 0.10, n_rows) - labels * np.random.normal(0.12, 0.15, n_rows)  # reduced shift, increased std
    ocr = np.clip(ocr, 0.2, 1.0).round(2)

    doc_quality = np.random.normal(0.85, 0.11, n_rows) - labels * np.random.normal(0.13, 0.14, n_rows)  # reduced shift, increased std
    doc_quality = np.clip(doc_quality, 0.2, 1.0).round(2)

    # IP/device changes: narrow gap (legit users can switch networks, fraud can be careful)
    ip_changes = np.random.choice([0, 1, 2, 3], size=n_rows, p=[0.8, 0.12, 0.06, 0.02])
    ip_changes = ip_changes + (labels * np.random.choice([0, 1, 2], size=n_rows, p=[0.75, 0.2, 0.05]))  # reduced fraud boost
    ip_changes = np.clip(ip_changes, 0, 10).astype(int)

    device_changes = np.random.choice([0, 1, 2], size=n_rows, p=[0.9, 0.09, 0.01])
    device_changes = device_changes + (labels * np.random.choice([0, 1], size=n_rows, p=[0.8, 0.2]))  # reduced fraud boost
    device_changes = np.clip(device_changes, 0, 10).astype(int)

    # Small Gaussian noise for realism
    loan_amount = (loan_amount + np.random.normal(0, 500, n_rows)).clip(1000, 800000).round(2)

    print('✅ Numeric features generated (11 features)')
    return {
        'loan_amount': loan_amount,
        'age': age,
        'typing_speed_wpm': typing,
        'error_rate_percent': error_rate,
        'hesitation_time_ms': hesitation,
        'form_completion_time_sec': completion,
        'copy_paste_count': copy_paste_count,
        'ocr_confidence': ocr,
        'document_quality': doc_quality,
        'ip_changes': ip_changes,
        'device_changes': device_changes,
    }


def generate_categorical_features(n_rows, labels):
    print('\n🏫 Generating categorical features...')
    institutions = [
        'IIT Bombay', 'VIT Vellore', 'Amity University', 'Delhi University',
        'Manipal Institute of Technology', 'SRM University', 'BITS Pilani', 'IIT Delhi',
        'IISc Bangalore', 'Anna University'
    ]

    # Slight bias: fraud applicants may disproportionately select certain institutions in some edge cases
    inst = np.random.choice(institutions, size=n_rows)
    idx = np.where(labels == 1)[0]
    # introduce modest bias for frauds to choose from smaller set sometimes
    if len(idx) > 0:
        inst[idx[:len(idx)//6]] = np.random.choice(institutions[:5], size=len(idx)//6)

    degree_levels = ['Bachelors', 'Masters', 'PhD', 'Diploma']
    degree = np.random.choice(degree_levels, size=n_rows, p=[0.7, 0.22, 0.05, 0.03])

    print('✅ Categorical features generated (2 features)')
    return {
        'institution': inst,
        'degree_level': degree
    }


def generate_boolean_features(n_rows, labels):
    print('\n🎓 Generating boolean features...')
    # used_scholarship: narrow gap (some fraud claim scholarships, some legit don't)
    used_scholarship = np.random.choice([0, 1], size=n_rows, p=[0.7, 0.3])
    used_scholarship = np.where(labels == 1, np.random.choice([0, 1], size=n_rows, p=[0.78, 0.22]), used_scholarship)  # narrowed from 0.85/0.15

    # previous_default: narrow gap (some legit have past issues, some fraud avoid triggering)
    prev_default = np.random.choice([0, 1], size=n_rows, p=[0.97, 0.03])
    prev_default = np.where(labels == 1, np.random.choice([0, 1], size=n_rows, p=[0.94, 0.06]), prev_default)  # narrowed from 0.92/0.08

    print('✅ Boolean features generated (2 features)')
    return {
        'used_scholarship': used_scholarship.astype(int),
        'previous_default': prev_default.astype(int)
    }


def assemble_dataset(n_rows=TOTAL_ROWS):
    labels = generate_target(n_rows)
    nums = generate_numeric_features(n_rows, labels)
    cats = generate_categorical_features(n_rows, labels)
    bools = generate_boolean_features(n_rows, labels)

    data = {**nums, **cats, **bools}
    data['is_fraud'] = labels

    print('\n🔨 Building DataFrame...')
    df = pd.DataFrame(data)
    print(f'✅ DataFrame created: {df.shape[0]:,} rows x {df.shape[1]:,} columns')

    # Add more aggressive overlap/noise flips: 20% of rows get adversarial tweaks
    flip_idx = np.random.choice(df.index, size=int(n_rows * 0.20), replace=False)  # increased from 12% to 20%
    total_flips = len(flip_idx)
    print(f'\n🎭 Applying adversarial tweaks to {total_flips:,} rows (20%)...')
    start_time = datetime.now()
    
    for idx, i in enumerate(flip_idx, 1):
        if df.at[i, 'is_fraud'] == 1:
            # make some fraud look highly legitimate (adversarial examples)
            df.at[i, 'ocr_confidence'] = min(1.0, df.at[i, 'ocr_confidence'] + np.random.uniform(0.25, 0.5))
            df.at[i, 'document_quality'] = min(1.0, df.at[i, 'document_quality'] + np.random.uniform(0.25, 0.5))
            df.at[i, 'copy_paste_count'] = max(0, int(df.at[i, 'copy_paste_count'] - np.random.randint(1, 4)))  # reduce copy/paste
            df.at[i, 'typing_speed_wpm'] = max(15, df.at[i, 'typing_speed_wpm'] - np.random.uniform(10, 25))  # slow down typing
        else:
            # make some legit look suspicious (noisy users)
            df.at[i, 'ocr_confidence'] = max(0.2, df.at[i, 'ocr_confidence'] - np.random.uniform(0.2, 0.5))
            df.at[i, 'document_quality'] = max(0.2, df.at[i, 'document_quality'] - np.random.uniform(0.2, 0.5))
            df.at[i, 'copy_paste_count'] = min(50, int(df.at[i, 'copy_paste_count'] + np.random.randint(2, 6)))  # increase copy/paste
            df.at[i, 'typing_speed_wpm'] = min(140, df.at[i, 'typing_speed_wpm'] + np.random.uniform(15, 30))  # speed up typing
        
        # Show progress every 10k rows
        if idx % 10000 == 0 or idx == total_flips:
            print_progress(idx, total_flips, start_time, prefix='Adversarial flips')

    
    print('\n✂️  Clipping numeric ranges to realistic values...')
    # Clip numeric ranges to realistic values
    df['loan_amount'] = df['loan_amount'].clip(1000, 800000).round(2)
    df['typing_speed_wpm'] = df['typing_speed_wpm'].clip(15, 140).round(1)
    df['error_rate_percent'] = df['error_rate_percent'].clip(0.1, 40).round(2)
    df['hesitation_time_ms'] = df['hesitation_time_ms'].clip(50, 12000).astype(int)
    df['form_completion_time_sec'] = df['form_completion_time_sec'].clip(60, 3600).astype(int)
    df['copy_paste_count'] = df['copy_paste_count'].clip(0, 50).astype(int)
    df['ocr_confidence'] = df['ocr_confidence'].clip(0.2, 1.0).round(2)
    df['document_quality'] = df['document_quality'].clip(0.2, 1.0).round(2)
    print('✅ All values clipped to realistic ranges')

    return df


def finalize_and_save(df, path='realistic_dataset.csv'):
    print(f'\n🔀 Shuffling {len(df):,} rows...')
    df = df.sample(frac=1, random_state=RANDOM_SEED).reset_index(drop=True)
    print('✅ Rows shuffled')
    
    print('🧹 Removing duplicates...')
    before = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    removed = before - len(df)
    print(f'✅ Removed {removed:,} duplicates')
    
    print(f'💾 Saving to {path}...')
    df.to_csv(path, index=False)
    print(f'✅ Dataset saved successfully!')
    return df


def summary_and_preview(df):
    print('\nSaved dataset shape:', df.shape)
    print('\nTarget distribution (is_fraud):')
    print(df['is_fraud'].value_counts(normalize=False))
    print('\nNumeric summary:')
    print(df.select_dtypes(include=[np.number]).describe().round(2))
    print('\nFirst 10 rows:')
    print(df.head(10).to_string())


def main():
    print('='*60)
    print(f'🚀 GENERATING STUDENT LOAN FRAUD DETECTION DATASET')
    print(f'   Total rows: {TOTAL_ROWS:,}')
    print(f'   Target: 50/50 fraud/legitimate split')
    print('='*60)
    
    overall_start = datetime.now()
    df = assemble_dataset(TOTAL_ROWS)
    df = finalize_and_save(df, path='realistic_dataset.csv')
    
    elapsed = (datetime.now() - overall_start).total_seconds()
    print(f'\n⏱️  Total generation time: {int(elapsed//60)}m {int(elapsed%60)}s')
    print(f'   Rate: {int(TOTAL_ROWS/elapsed):,} rows/second')
    
    summary_and_preview(df)
    return df


if __name__ == '__main__':
    main()
