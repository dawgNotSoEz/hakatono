import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import (
    accuracy_score, 
    classification_report, 
    confusion_matrix,
    roc_auc_score,
    roc_curve,
    precision_recall_curve,
    f1_score,
    average_precision_score
)
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
import pickle
import os
import sys
import time
import threading
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

FILE_PATH = r"C:\Users\pkaur\Documents\code\hackathon\fraud\data\realistic_dataset.csv"

class FraudDetectionPipeline:
    """Optimized fraud detection pipeline with preprocessing and model training."""
    
    def __init__(self, model_type='xgboost', scale_features=True):
        """
        Initialize the fraud detection pipeline.
        
        Args:
            model_type (str): 'xgboost' or 'randomforest'
            scale_features (bool): Whether to scale numerical features
        """
        self.model_type = model_type
        self.scale_features = scale_features
        self.scaler = StandardScaler() if scale_features else None
        self.model = None
        self.feature_names = None
        self.label_encoders = {}
        
    def load_data(self, filepath=FILE_PATH):
        """Load and validate the dataset."""
        try:
            df = pd.read_csv(filepath)
            print(f"✅ Data loaded successfully! Shape: {df.shape}")
            
            # Validate required columns
            required_cols = ['is_fraud']
            if not all(col in df.columns for col in required_cols):
                raise ValueError(f"Missing required columns: {required_cols}")
            
            return df
        except FileNotFoundError:
            print(f"❌ Error: '{filepath}' not found.")
            raise
        except Exception as e:
            print(f"❌ Error loading data: {str(e)}")
            raise
    
    def preprocess_data(self, df):
        """
        Preprocess the dataset with intelligent feature handling.
        IMPORTANT: This only identifies features and separates X/y.
        Encoding and scaling MUST be done after train/test split to avoid leakage.
        
        Args:
            df (pd.DataFrame): Raw dataset
            
        Returns:
            tuple: (X, y)
        """
        df = df.copy()
        
        # Identify columns to drop
        drop_cols = ['name', 'email', 'is_fraud']
        
        # Keep 'institution' for now - will encode AFTER split
        
        # Separate features and target
        y = df['is_fraud']
        X = df.drop(columns=drop_cols, errors='ignore')
        
        # Handle missing values (basic imputation only - no fit/transform)
        if X.isnull().sum().sum() > 0:
            print(f"⚠️  Handling {X.isnull().sum().sum()} missing values...")
            # Use simple forward fill to avoid computing statistics that could leak
            X = X.fillna(method='ffill').fillna(method='bfill')
        
        print(f"\n📊 Raw features before encoding ({len(X.columns)}):")
        print(list(X.columns))
        
        return X, y
    
    def create_model(self):
        """Create and configure the ML model with optimized hyperparameters."""
        if self.model_type == 'xgboost':
            model = XGBClassifier(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.1,
                subsample=0.8,
                colsample_bytree=0.8,
                gamma=1,
                min_child_weight=1,
                reg_alpha=0.1,
                reg_lambda=1,
                scale_pos_weight=1,  # Adjust based on class imbalance
                use_label_encoder=False,
                eval_metric='logloss',
                random_state=42,
                n_jobs=-1
            )
        elif self.model_type == 'randomforest':
            model = RandomForestClassifier(
                n_estimators=200,
                max_depth=15,
                min_samples_split=5,
                min_samples_leaf=2,
                max_features='sqrt',
                bootstrap=True,
                oob_score=True,
                random_state=42,
                n_jobs=-1,
                class_weight='balanced'
            )
        else:
            raise ValueError(f"Unknown model type: {self.model_type}")
        
        return model
    
    def train(self, X, y, test_size=0.2, cross_validate=True):
        """
        Train the model with optional cross-validation.
        CRITICAL: Fit encoders and scalers ONLY on training data to prevent leakage.
        
        Args:
            X (pd.DataFrame): Features
            y (pd.Series): Target variable
            test_size (float): Proportion of test set
            cross_validate (bool): Whether to perform cross-validation
        """
        # Check class imbalance
        fraud_ratio = y.sum() / len(y)
        print(f"\n📈 Class distribution: {fraud_ratio:.2%} fraud, {1-fraud_ratio:.2%} legitimate")
        
        if fraud_ratio < 0.1 or fraud_ratio > 0.9:
            print("⚠️  Significant class imbalance detected!")
        
        # Split data FIRST - before any encoding or scaling
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, 
            test_size=test_size, 
            random_state=42, 
            stratify=y
        )
        
        print(f"\n📦 Training set: {X_train.shape[0]} samples")
        print(f"📦 Testing set: {X_test.shape[0]} samples")
        
        # --- CRITICAL: Fit encoders ONLY on training data ---
        if 'institution' in X_train.columns:
            print("\n🔧 Encoding 'institution' column (fit on train only)...")
            le = LabelEncoder()
            X_train['institution_encoded'] = le.fit_transform(X_train['institution'].astype(str))
            X_test['institution_encoded'] = le.transform(X_test['institution'].astype(str))
            self.label_encoders['institution'] = le
            
            # Drop original column
            X_train = X_train.drop(columns=['institution'])
            X_test = X_test.drop(columns=['institution'])

        # Encode 'degree_level' if present (fit on train only)
        if 'degree_level' in X_train.columns:
            print("\n🔧 Encoding 'degree_level' column (fit on train only)...")
            le_deg = LabelEncoder()
            X_train['degree_level_encoded'] = le_deg.fit_transform(X_train['degree_level'].astype(str))
            X_test['degree_level_encoded'] = le_deg.transform(X_test['degree_level'].astype(str))
            self.label_encoders['degree_level'] = le_deg

            # Drop original column
            X_train = X_train.drop(columns=['degree_level'])
            X_test = X_test.drop(columns=['degree_level'])
        
        # Store feature names after encoding
        self.feature_names = list(X_train.columns)
        print(f"\n📊 Final features after encoding ({len(self.feature_names)}):")
        print(self.feature_names)
        
        # --- CRITICAL: Fit scaler ONLY on training data ---
        if self.scale_features:
            print("\n🔧 Scaling features (fit on train only)...")
            numerical_cols = X_train.select_dtypes(include=[np.number]).columns
            
            self.scaler = StandardScaler()
            # compute defaults (medians/modes) before scaling for predictable imputation
            self.feature_defaults = {}
            for col in X_train.columns:
                if col in numerical_cols:
                    self.feature_defaults[col] = X_train[col].median()
                else:
                    # for categorical/boolean, use mode
                    try:
                        self.feature_defaults[col] = X_train[col].mode().iloc[0]
                    except Exception:
                        self.feature_defaults[col] = 0

            X_train[numerical_cols] = self.scaler.fit_transform(X_train[numerical_cols])
            X_test[numerical_cols] = self.scaler.transform(X_test[numerical_cols])
        
        # Create and train model
        self.model = self.create_model()
        
        print(f"\n🚀 Training {self.model_type.upper()} model...")
        self.model.fit(X_train, y_train)
        print("✅ Model training complete!")
        
        # Cross-validation (on training data only)
        if cross_validate:
            print("\n🔄 Performing 5-fold cross-validation on TRAINING data...")
            cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
            cv_scores = cross_val_score(self.model, X_train, y_train, cv=cv, scoring='f1')
            print(f"   CV F1 Scores: {cv_scores}")
            print(f"   Mean CV F1: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
        
        return X_train, X_test, y_train, y_test
    
    def evaluate(self, X_test, y_test):
        """
        Comprehensive model evaluation.
        
        Args:
            X_test (pd.DataFrame): Test features
            y_test (pd.Series): Test target
        """
        print("\n" + "="*60)
        print("📊 MODEL EVALUATION")
        print("="*60)
        
        # Predictions
        y_pred = self.model.predict(X_test)
        y_pred_proba = self.model.predict_proba(X_test)[:, 1]
        
        # Core metrics
        accuracy = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        print(f"\n🎯 Accuracy:  {accuracy:.4f}")
        print(f"🎯 F1 Score:  {f1:.4f}")
        print(f"🎯 ROC AUC:   {roc_auc:.4f}")
        
        # Detailed classification report
        print("\n📋 Classification Report:")
        print(classification_report(
            y_test, y_pred, 
            target_names=['Legitimate', 'Fraudulent'],
            digits=4
        ))
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)
        cm_df = pd.DataFrame(
            cm,
            index=['Actual Legitimate', 'Actual Fraudulent'],
            columns=['Predicted Legitimate', 'Predicted Fraudulent']
        )
        print("🔢 Confusion Matrix:")
        print(cm_df)
        
        # Feature importance
        if hasattr(self.model, 'feature_importances_'):
            print("\n🔝 Top 10 Most Important Features:")
            feature_importance = pd.DataFrame({
                'feature': self.feature_names,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=False)
            
            for idx, row in feature_importance.head(10).iterrows():
                print(f"   {row['feature']:30s}: {row['importance']:.4f}")
        
        return {
            'accuracy': accuracy,
            'f1_score': f1,
            'roc_auc': roc_auc,
            'confusion_matrix': cm,
            'y_pred': y_pred,
            'y_pred_proba': y_pred_proba
        }
    
    def save_model(self, filename='fraud_detection_model.pkl'):
        """Save the complete pipeline to disk."""
        pipeline_data = {
            'model': self.model,
            'scaler': self.scaler,
            'feature_names': self.feature_names,
            'label_encoders': self.label_encoders,
            'feature_defaults': getattr(self, 'feature_defaults', None),
            'model_type': self.model_type,
            'scale_features': self.scale_features
        }
        
        with open(filename, 'wb') as f:
            pickle.dump(pipeline_data, f, protocol=pickle.HIGHEST_PROTOCOL)
        
        print(f"\n💾 Model pipeline saved as '{filename}'")
    
    @staticmethod
    def load_model(filename='fraud_detection_model.pkl'):
        """Load a saved pipeline from disk."""
        with open(filename, 'rb') as f:
            pipeline_data = pickle.load(f)
        
        pipeline = FraudDetectionPipeline(
            model_type=pipeline_data['model_type'],
            scale_features=pipeline_data['scale_features']
        )
        pipeline.model = pipeline_data['model']
        pipeline.scaler = pipeline_data['scaler']
        pipeline.feature_names = pipeline_data['feature_names']
        pipeline.label_encoders = pipeline_data['label_encoders']
        pipeline.feature_defaults = pipeline_data.get('feature_defaults', {})
        
        return pipeline
    
    def predict_sample(self, sample_data):
        """
        Make prediction on a single sample.
        
        Args:
            sample_data (dict): Dictionary of feature values
            
        Returns:
            dict: Prediction results
        """
        # Create DataFrame from input
        sample_df = pd.DataFrame([sample_data])

        # If user provided raw categorical values (e.g., 'institution', 'degree_level'),
        # encode them using saved label encoders.
        for orig_col, le in self.label_encoders.items():
            enc_col = orig_col + '_encoded'
            if orig_col in sample_df.columns:
                try:
                    sample_df[enc_col] = le.transform(sample_df[orig_col].astype(str))
                except Exception:
                    # unseen category -> assign a fallback value (mode)
                    sample_df[enc_col] = self.feature_defaults.get(enc_col, 0)
                sample_df = sample_df.drop(columns=[orig_col])

        # Ensure all required features are present; fill from feature_defaults when available
        for feat in self.feature_names:
            if feat not in sample_df.columns:
                default_val = None
                if hasattr(self, 'feature_defaults') and feat in self.feature_defaults:
                    default_val = self.feature_defaults[feat]
                else:
                    # fallbacks: numeric 0, categorical 0
                    default_val = 0
                sample_df[feat] = default_val

        # Reorder columns to match training
        sample_df = sample_df[self.feature_names]

        # Scale numeric columns if needed
        if self.scale_features and self.scaler is not None:
            numeric_cols = sample_df.select_dtypes(include=[np.number]).columns
            sample_df[numeric_cols] = self.scaler.transform(sample_df[numeric_cols])

        # Predict
        prediction = self.model.predict(sample_df)[0]
        prediction_proba = self.model.predict_proba(sample_df)[0]
        
        return {
            'prediction': prediction,
            'probability_legitimate': prediction_proba[0],
            'probability_fraud': prediction_proba[1],
            'is_fraud': bool(prediction),
            'confidence': max(prediction_proba)
        }
    
    def run_shuffle_test(self, X_train, X_test, y_train, y_test):
        """
        Sanity check: Train model with shuffled labels.
        Performance should drop to baseline (~0.5 AUC) if no leakage exists.
        
        Args:
            X_train, X_test, y_train, y_test: Training and test data
            
        Returns:
            dict: Results with shuffled labels
        """
        print("\n" + "="*60)
        print("🔀 LABEL SHUFFLE TEST (Sanity Check for Data Leakage)")
        print("="*60)
        print("Training model with randomly shuffled labels...")
        print("Expected: Performance should drop to ~0.5 AUC (random guessing)")
        print("If performance stays high → DATA LEAKAGE detected!")
        
        # Shuffle labels
        shuffled_y_train = np.random.permutation(y_train.values)
        
        # Clone and train model with shuffled labels
        from sklearn.base import clone
        shuffled_model = clone(self.model)
        shuffled_model.fit(X_train, shuffled_y_train)
        
        # Evaluate
        y_pred = shuffled_model.predict(X_test)
        y_pred_proba = shuffled_model.predict_proba(X_test)[:, 1]
        
        accuracy = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        print(f"\n📊 Shuffled Label Results:")
        print(f"   Accuracy:  {accuracy:.4f}")
        print(f"   F1 Score:  {f1:.4f}")
        print(f"   ROC AUC:   {roc_auc:.4f}")
        
        if roc_auc > 0.6:
            print("\n⚠️  WARNING: AUC > 0.6 with shuffled labels!")
            print("   This suggests potential DATA LEAKAGE.")
        else:
            print("\n✅ PASS: Performance dropped as expected (no leakage detected)")
        
        return {
            'accuracy': accuracy,
            'f1_score': f1,
            'roc_auc': roc_auc
        }
    
    def compute_permutation_importance(self, X_test, y_test, n_repeats=10):
        """
        Compute permutation importance to identify which features are most critical.
        
        Args:
            X_test: Test features
            y_test: Test labels
            n_repeats: Number of times to permute each feature
            
        Returns:
            pd.DataFrame: Feature importance scores
        """
        print("\n" + "="*60)
        print("🔍 PERMUTATION IMPORTANCE ANALYSIS")
        print("="*60)
        print(f"Computing permutation importance (n_repeats={n_repeats})...")
        
        result = permutation_importance(
            self.model, X_test, y_test, 
            n_repeats=n_repeats, 
            random_state=42, 
            n_jobs=-1,
            scoring='roc_auc'
        )
        
        importance_df = pd.DataFrame({
            'feature': self.feature_names,
            'importance_mean': result.importances_mean,
            'importance_std': result.importances_std
        }).sort_values('importance_mean', ascending=False)
        
        print(f"\n🔝 Top 10 Features by Permutation Importance:")
        print(importance_df.head(10).to_string(index=False))
        
        # Check if single feature dominates
        top_importance = importance_df.iloc[0]['importance_mean']
        second_importance = importance_df.iloc[1]['importance_mean']
        
        if top_importance > 0.3 and top_importance > 3 * second_importance:
            print(f"\n⚠️  WARNING: '{importance_df.iloc[0]['feature']}' dominates!")
            print(f"   Single feature has very high importance ({top_importance:.4f})")
            print(f"   This may indicate the feature is too powerful (check for leakage)")
        
        return importance_df
    
    def train_single_feature_baseline(self, X_train, X_test, y_train, y_test, top_n=3):
        """
        Train simple logistic regression on top N features as baseline.
        If simple model achieves near-perfect performance, features are too powerful.
        
        Args:
            X_train, X_test, y_train, y_test: Training and test data
            top_n: Number of top features to use
            
        Returns:
            dict: Baseline results
        """
        print("\n" + "="*60)
        print(f"📈 SINGLE-FEATURE BASELINE TEST (Top {top_n} features)")
        print("="*60)
        
        # Get top features from current model
        if hasattr(self.model, 'feature_importances_'):
            feature_importance = pd.DataFrame({
                'feature': self.feature_names,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=False)
            
            top_features = feature_importance.head(top_n)['feature'].tolist()
        else:
            # Fallback: use first N features
            top_features = self.feature_names[:top_n]
        
        print(f"Using features: {top_features}")
        
        # Train simple logistic regression
        lr = LogisticRegression(max_iter=1000, random_state=42)
        lr.fit(X_train[top_features], y_train)
        
        # Evaluate
        y_pred = lr.predict(X_test[top_features])
        y_pred_proba = lr.predict_proba(X_test[top_features])[:, 1]
        
        accuracy = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        print(f"\n📊 Baseline Results (Logistic Regression on top {top_n} features):")
        print(f"   Accuracy:  {accuracy:.4f}")
        print(f"   F1 Score:  {f1:.4f}")
        print(f"   ROC AUC:   {roc_auc:.4f}")
        
        if roc_auc > 0.95:
            print("\n⚠️  WARNING: Simple model achieves near-perfect performance!")
            print(f"   Top {top_n} features alone give AUC = {roc_auc:.4f}")
            print(f"   This suggests features may be too powerful/separable")
        else:
            print(f"\n✅ Baseline is reasonable (AUC = {roc_auc:.4f})")
        
        # Print feature coefficients
        print(f"\n📊 Logistic Regression Coefficients:")
        coef_df = pd.DataFrame({
            'feature': top_features,
            'coefficient': lr.coef_[0]
        }).sort_values('coefficient', key=abs, ascending=False)
        print(coef_df.to_string(index=False))
        
        return {
            'accuracy': accuracy,
            'f1_score': f1,
            'roc_auc': roc_auc,
            'top_features': top_features,
            'coefficients': coef_df
        }
    
    def compute_precision_recall_metrics(self, X_test, y_test):
        """
        Compute precision-recall curve and average precision score.
        Important for imbalanced classification tasks.
        
        Args:
            X_test: Test features
            y_test: Test labels
            
        Returns:
            dict: Precision-recall metrics
        """
        print("\n" + "="*60)
        print("📊 PRECISION-RECALL ANALYSIS")
        print("="*60)
        
        y_pred_proba = self.model.predict_proba(X_test)[:, 1]
        
        # Compute precision-recall curve
        precision, recall, thresholds = precision_recall_curve(y_test, y_pred_proba)
        avg_precision = average_precision_score(y_test, y_pred_proba)
        
        print(f"Average Precision Score: {avg_precision:.4f}")
        print(f"(Higher is better, 1.0 = perfect)")
        
        # Find optimal threshold (maximize F1)
        f1_scores = 2 * (precision[:-1] * recall[:-1]) / (precision[:-1] + recall[:-1] + 1e-10)
        optimal_idx = np.argmax(f1_scores)
        optimal_threshold = thresholds[optimal_idx]
        
        print(f"\n📌 Optimal Decision Threshold: {optimal_threshold:.4f}")
        print(f"   At this threshold:")
        print(f"   Precision: {precision[optimal_idx]:.4f}")
        print(f"   Recall:    {recall[optimal_idx]:.4f}")
        print(f"   F1 Score:  {f1_scores[optimal_idx]:.4f}")
        
        return {
            'average_precision': avg_precision,
            'optimal_threshold': optimal_threshold,
            'optimal_precision': precision[optimal_idx],
            'optimal_recall': recall[optimal_idx],
            'optimal_f1': f1_scores[optimal_idx],
            'precision_curve': precision,
            'recall_curve': recall,
            'thresholds': thresholds
        }
    
    def run_all_diagnostics(self, X_train, X_test, y_train, y_test):
        """
        Run all diagnostic tests in sequence.
        
        Args:
            X_train, X_test, y_train, y_test: Training and test data
            
        Returns:
            dict: All diagnostic results
        """
        results = {}
        
        results['shuffle_test'] = self.run_shuffle_test(X_train, X_test, y_train, y_test)
        results['permutation_importance'] = self.compute_permutation_importance(X_test, y_test)
        results['baseline_test'] = self.train_single_feature_baseline(X_train, X_test, y_train, y_test)
        results['precision_recall'] = self.compute_precision_recall_metrics(X_test, y_test)
        
        return results


# --- MAIN EXECUTION ---
def main():
    """Main execution function."""
    
    # Initialize pipeline
    pipeline = FraudDetectionPipeline(
        model_type='xgboost',  # or 'randomforest'
        scale_features=True
    )
    
    # Load data
    df = pipeline.load_data(FILE_PATH)
    
    # For large datasets (>1M rows), sample for training efficiency
    if len(df) > 1000000:
        print(f"\n⚠️  Large dataset detected ({len(df):,} rows)")
        print(f"📦 Sampling 1,000,000 rows for training (stratified)...")
        train_df = df.groupby('is_fraud', group_keys=False).apply(
            lambda x: x.sample(min(len(x), 500000), random_state=42)
        ).reset_index(drop=True)
        print(f"✅ Training sample: {len(train_df):,} rows")
    else:
        train_df = df
    
    # Preprocess
    X, y = pipeline.preprocess_data(train_df)
    
    # Train model
    X_train, X_test, y_train, y_test = pipeline.train(
        X, y, 
        test_size=0.2, 
        cross_validate=True
    )
    
    # Evaluate
    results = pipeline.evaluate(X_test, y_test)
    
    # Save model
    pipeline.save_model('fraud_detection_model.pkl')
    
    # --- Test on 100k random samples from the CSV with real-time progress ---
    print("\n" + "="*60)
    print("🧪 TESTING 100,000 RANDOM SAMPLES FROM CSV")
    print("="*60)

    # Select 100k random indices from the original dataframe
    n_test_samples = min(100000, len(df))
    print(f"\nSelecting {n_test_samples:,} random samples...")
    sample_indices = df.sample(n=n_test_samples, random_state=42).index.tolist()

    # Collect results for a summary
    sample_records = []
    
    # Progress tracking variables
    completed = [0]  # Use list to allow modification in nested function
    start_time = datetime.now()
    stop_progress = [False]
    
    def print_progress_live():
        """Print live progress updates every second."""
        while not stop_progress[0]:
            current = completed[0]
            if current > 0:
                elapsed = (datetime.now() - start_time).total_seconds()
                rate = current / elapsed if elapsed > 0 else 0
                percent = 100 * (current / n_test_samples)
                
                if rate > 0:
                    remaining_secs = (n_test_samples - current) / rate
                    eta_mins = int(remaining_secs // 60)
                    eta_secs = int(remaining_secs % 60)
                    eta_str = f"ETA: {eta_mins}m {eta_secs}s"
                else:
                    eta_str = "ETA: calculating..."
                
                # Progress bar
                filled = int(50 * current / n_test_samples)
                bar = '█' * filled + '░' * (50 - filled)
                
                sys.stdout.write(f'\r|{bar}| {percent:.1f}% ({current:,}/{n_test_samples:,}) | {rate:.0f} samples/sec | {eta_str}')
                sys.stdout.flush()
            
            time.sleep(1)
    
    # Start progress thread
    progress_thread = threading.Thread(target=print_progress_live, daemon=True)
    progress_thread.start()
    
    print(f"\nProcessing {n_test_samples:,} samples...\n")

    for i, idx in enumerate(sample_indices, start=1):
        # Retrieve the original row as dict
        row = df.loc[idx].to_dict()
        # Remove target if present to mimic raw input
        actual_label = None
        if 'is_fraud' in row:
            actual_label = int(row.pop('is_fraud'))

        # Predict using the pipeline
        result = pipeline.predict_sample(row)
        pred = int(result['is_fraud'])
        prob_fraud = float(result['probability_fraud'])

        # Store record
        sample_records.append({
            'sample_no': i,
            'index': idx,
            'pred': pred,
            'prob_fraud': prob_fraud,
            'actual': actual_label
        })
        
        # Update progress counter
        completed[0] = i
    
    # Stop progress thread
    stop_progress[0] = True
    time.sleep(1.5)  # Give thread time to finish
    print()  # New line after progress bar
    
    # Calculate total time
    total_time = (datetime.now() - start_time).total_seconds()
    print(f"\n✅ Completed {n_test_samples:,} predictions in {int(total_time//60)}m {int(total_time%60)}s")
    print(f"   Average rate: {n_test_samples/total_time:.1f} samples/sec")

    # Build a DataFrame of sample results
    summary_df = pd.DataFrame(sample_records)
    
    print("\n" + "="*60)
    print("📊 PREDICTION RESULTS SUMMARY")
    print("="*60)

    # Compute confusion categories where actual is available
    available = summary_df[summary_df['actual'].notnull()].copy()
    if not available.empty:
        available['actual'] = available['actual'].astype(int)
        available['pred'] = available['pred'].astype(int)

        tp_idx = available[(available['pred'] == 1) & (available['actual'] == 1)]['index'].tolist()
        tn_idx = available[(available['pred'] == 0) & (available['actual'] == 0)]['index'].tolist()
        fp_idx = available[(available['pred'] == 1) & (available['actual'] == 0)]['index'].tolist()
        fn_idx = available[(available['pred'] == 0) & (available['actual'] == 1)]['index'].tolist()

        # Print a clear 2x2 confusion matrix (Actual x Predicted)
        print("\n" + "="*40)
        print("Confusion matrix on sampled rows (threshold=0.5):")
        print("="*40)
        tn = len(tn_idx)
        fp = len(fp_idx)
        fn = len(fn_idx)
        tp = len(tp_idx)
        cm_df_display = pd.DataFrame(
            [[tn, fp], [fn, tp]],
            index=['Actual 0 (Legit)', 'Actual 1 (Fraud)'],
            columns=['Pred 0 (Legit)', 'Pred 1 (Fraud)']
        )
        print(cm_df_display.to_string())

        # Print indices for each category on separate lines (compact)
        def list_to_str(lst):
            if not lst:
                return '[]'
            return '[' + ', '.join(map(str, lst)) + ']'

        print("\nIndices by category:")
        print(f"  True Positives ({tp}): {list_to_str(tp_idx)}")
        print(f"  True Negatives ({tn}): {list_to_str(tn_idx)}")
        print(f"  False Positives ({fp}): {list_to_str(fp_idx)}")
        print(f"  False Negatives ({fn}): {list_to_str(fn_idx)}")

        # Now compute alternative confusion using optimal precision-recall threshold
        try:
            pr = pipeline.compute_precision_recall_metrics(X_test, y_test)
            opt_threshold = pr.get('optimal_threshold', 0.5)
            print(f"\nUsing optimal PR threshold = {opt_threshold:.4f} to re-evaluate samples")

            # Recompute predictions using opt_threshold
            available['pred_by_opt'] = (available['prob_fraud'] >= opt_threshold).astype(int)

            tp_idx_opt = available[(available['pred_by_opt'] == 1) & (available['actual'] == 1)]['index'].tolist()
            tn_idx_opt = available[(available['pred_by_opt'] == 0) & (available['actual'] == 0)]['index'].tolist()
            fp_idx_opt = available[(available['pred_by_opt'] == 1) & (available['actual'] == 0)]['index'].tolist()
            fn_idx_opt = available[(available['pred_by_opt'] == 0) & (available['actual'] == 1)]['index'].tolist()

            print("\n" + "="*40)
            print("Confusion matrix with optimal PR threshold:")
            print("="*40)
            tn_o = len(tn_idx_opt)
            fp_o = len(fp_idx_opt)
            fn_o = len(fn_idx_opt)
            tp_o = len(tp_idx_opt)
            cm_opt_display = pd.DataFrame(
                [[tn_o, fp_o], [fn_o, tp_o]],
                index=['Actual 0 (Legit)', 'Actual 1 (Fraud)'],
                columns=['Pred 0 (Legit)', 'Pred 1 (Fraud)']
            )
            print(cm_opt_display.to_string())

            print("\nIndices by category (optimal threshold):")
            print(f"  True Positives ({tp_o}): {list_to_str(tp_idx_opt)}")
            print(f"  True Negatives ({tn_o}): {list_to_str(tn_idx_opt)}")
            print(f"  False Positives ({fp_o}): {list_to_str(fp_idx_opt)}")
            print(f"  False Negatives ({fn_o}): {list_to_str(fn_idx_opt)}")

        except Exception as e:
            print(f"Could not compute alternative threshold: {e}")

        # Final table: each category with indices in last row (as requested)
        # Final summary table with indices as comma-separated strings
        final_table = pd.DataFrame({
            'category': ['true_positive', 'true_negative', 'false_positive', 'false_negative'],
            'count': [tp, tn, fp, fn],
            'indices': [list_to_str(tp_idx), list_to_str(tn_idx), list_to_str(fp_idx), list_to_str(fn_idx)]
        })

        print("\nFinal summary table (indices in last column):")
        print(final_table.to_string(index=False))
    else:
        print("No actual labels available for the sampled rows; cannot compute confusion summary.")


if __name__ == "__main__":
    main()