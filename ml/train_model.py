
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
    f1_score
)
import pickle
import os
import sys
import warnings
warnings.filterwarnings('ignore')

class FraudDetectionPipeline:
    """
    A complete pipeline for training a fraud detection model.
    This class handles data loading, preprocessing (including encoding and scaling),
    training, evaluation, and saving/loading the entire pipeline.
    It is designed to prevent data leakage by fitting transformers only on training data.
    """

    def __init__(self, model_type='xgboost', scale_features=True):
        self.model_type = model_type
        self.scale_features = scale_features
        self.scaler = StandardScaler() if scale_features else None
        self.model = None
        self.feature_names = None
        self.label_encoders = {}
        self.feature_defaults = {}

    def load_data(self, filepath):
        """Loads data from a CSV file."""
        try:
            df = pd.read_csv(filepath)
            print(f"✅ Data loaded successfully! Shape: {df.shape}")
            return df
        except FileNotFoundError:
            print(f"❌ Error: Dataset not found at '{filepath}'.")
            raise

    def preprocess_data(self, df):
        """Separates features (X) and target (y) from the dataframe."""
        df = df.copy()
        if 'is_fraud' not in df.columns:
            raise ValueError("Target column 'is_fraud' not found in the dataframe.")
        y = df['is_fraud']
        X = df.drop(columns=['is_fraud'], errors='ignore')
        if X.isnull().sum().sum() > 0:
            X = X.fillna(method='ffill').fillna(method='bfill')
        return X, y

    def create_model(self):
        """Creates and configures the machine learning model."""
        if self.model_type == 'xgboost':
            model = XGBClassifier(
                n_estimators=200, max_depth=6, learning_rate=0.1, subsample=0.8,
                colsample_bytree=0.8, use_label_encoder=False, eval_metric='logloss',
                random_state=42, tree_method='gpu_hist'
            )
        else:
            model = RandomForestClassifier(
                n_estimators=200, max_depth=15, class_weight='balanced',
                random_state=42, n_jobs=-1
            )
        return model

    def train(self, X, y, test_size=0.2):
        """Trains the model, handling encoding and scaling correctly."""
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )

        categorical_cols = X_train.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            le = LabelEncoder()
            X_train[col] = le.fit_transform(X_train[col].astype(str))
            X_test[col] = X_test[col].apply(lambda s: le.transform([s])[0] if s in le.classes_ else -1)
            self.label_encoders[col] = le

        if self.scale_features:
            numerical_cols = X_train.select_dtypes(include=np.number).columns
            self.scaler = StandardScaler()
            X_train[numerical_cols] = self.scaler.fit_transform(X_train[numerical_cols])
            X_test[numerical_cols] = self.scaler.transform(X_test[numerical_cols])

        self.feature_names = list(X_train.columns)
        for col in self.feature_names:
            if pd.api.types.is_numeric_dtype(X_train[col]):
                self.feature_defaults[col] = X_train[col].median()
            else:
                self.feature_defaults[col] = X_train[col].mode()[0]

        self.model = self.create_model()
        print(f"\\n🚀 Training {self.model_type.upper()} model on {len(X_train):,} samples...")
        self.model.fit(X_train, y_train)
        print("✅ Model training complete!")
        return X_train, X_test, y_train, y_test

    def evaluate(self, X_test, y_test):
        """Evaluates the trained model on the test set."""
        y_pred = self.model.predict(X_test)
        y_pred_proba = self.model.predict_proba(X_test)[:, 1]
        print("\\n" + "="*50 + "\\n📊 MODEL EVALUATION RESULTS\\n" + "="*50)
        print(f"Accuracy:  {accuracy_score(y_test, y_pred):.4f}")
        print(f"F1 Score:  {f1_score(y_test, y_pred):.4f}")
        print(f"ROC AUC:   {roc_auc_score(y_test, y_pred_proba):.4f}")
        print("\\nClassification Report:\\n", classification_report(y_test, y_pred, target_names=['Legitimate', 'Fraudulent']))
        print("="*50)

    def save_model(self, filename):
        """Saves the entire pipeline object to a pickle file."""
        pipeline_data = {
            'model': self.model, 'scaler': self.scaler, 'feature_names': self.feature_names,
            'label_encoders': self.label_encoders, 'feature_defaults': self.feature_defaults,
            'model_type': self.model_type, 'scale_features': self.scale_features
        }
        with open(filename, 'wb') as f:
            pickle.dump(pipeline_data, f)
        print(f"\\n💾 Model pipeline saved successfully to '{filename}'")

    @staticmethod
    def load_model(filename):
        """Loads a complete pipeline object from a pickle file."""
        with open(filename, 'rb') as f:
            pipeline_data = pickle.load(f)
        pipeline = FraudDetectionPipeline(
            model_type=pipeline_data['model_type'], scale_features=pipeline_data['scale_features']
        )
        pipeline.model = pipeline_data['model']
        pipeline.scaler = pipeline_data['scaler']
        pipeline.feature_names = pipeline_data['feature_names']
        pipeline.label_encoders = pipeline_data['label_encoders']
        pipeline.feature_defaults = pipeline_data.get('feature_defaults', {})
        print(f"✅ Model pipeline loaded successfully from '{filename}'")
        return pipeline

    def predict_sample(self, sample_data: dict):
        """Makes a prediction on a single raw data sample (dictionary)."""
        if not all([self.model, self.feature_names]):
            raise RuntimeError("Model is not trained. Call train() before predicting.")
        sample_df = pd.DataFrame([sample_data])
        for col, le in self.label_encoders.items():
            if col in sample_df.columns:
                sample_df[col] = sample_df[col].apply(lambda s: le.transform([s])[0] if s in le.classes_ else -1)
        for feat in self.feature_names:
            if feat not in sample_df.columns:
                sample_df[feat] = self.feature_defaults.get(feat, 0)
        sample_df = sample_df[self.feature_names]
        if self.scale_features and self.scaler:
            numeric_cols = sample_df.select_dtypes(include=np.number).columns
            if len(numeric_cols) > 0:
                sample_df[numeric_cols] = self.scaler.transform(sample_df[numeric_cols])
        prediction = self.model.predict(sample_df)[0]
        probability = self.model.predict_proba(sample_df)[0][1]
        return {"prediction": int(prediction), "probability": float(probability)}

print("✅ Corrected train_model.py script has been written to Google Drive.")
