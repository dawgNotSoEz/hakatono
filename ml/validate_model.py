"""
Comprehensive Model Validation and Diagnostic Script

This script runs extensive diagnostics to verify the fraud detection model
is realistic and not suffering from data leakage or overfitting.

Diagnostics include:
- Feature distribution overlap analysis
- Label shuffle sanity check
- Permutation importance analysis
- Single-feature baseline tests
- Precision-recall analysis
- Cross-validation with proper splits
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from train_model import FraudDetectionPipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score
import warnings
warnings.filterwarnings('ignore')

FILE_PATH = r"C:\Users\pkaur\Documents\code\hackathon\fraud\data\realistic_dataset.csv"


class ModelValidator:
    """Comprehensive model validation and diagnostics."""
    
    def __init__(self, pipeline, df):
        """
        Initialize validator.
        
        Args:
            pipeline: Trained FraudDetectionPipeline
            df: Original dataframe
        """
        self.pipeline = pipeline
        self.df = df
        self.fraud_df = df[df['is_fraud'] == 1]
        self.legit_df = df[df['is_fraud'] == 0]
    
    def plot_feature_distributions(self, features=None, save_path='feature_distributions.png'):
        """
        Plot feature distributions for fraud vs legitimate to visualize overlap.
        
        Args:
            features: List of features to plot (None = all numerical features)
            save_path: Path to save the plot
        """
        print("\n" + "="*70)
        print("📊 FEATURE DISTRIBUTION OVERLAP ANALYSIS")
        print("="*70)
        
        if features is None:
            # Select key behavioral features
            features = [
                'typing_speed_wpm', 'error_rate_percent', 'copy_paste_count',
                'ocr_confidence', 'document_quality', 'form_completion_time_sec',
                'hesitation_time_ms', 'loan_amount'
            ]
            # Filter to available features
            features = [f for f in features if f in self.df.columns]
        
        n_features = len(features)
        n_cols = 3
        n_rows = (n_features + n_cols - 1) // n_cols
        
        fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 4*n_rows))
        axes = axes.flatten() if n_rows > 1 else [axes] if n_cols == 1 else axes
        
        for idx, feature in enumerate(features):
            ax = axes[idx]
            
            # Plot distributions
            legit_vals = self.legit_df[feature].dropna()
            fraud_vals = self.fraud_df[feature].dropna()
            
            ax.hist(legit_vals, bins=30, alpha=0.5, label='Legitimate', color='green', density=True)
            ax.hist(fraud_vals, bins=30, alpha=0.5, label='Fraud', color='red', density=True)
            
            ax.set_xlabel(feature)
            ax.set_ylabel('Density')
            ax.set_title(f'{feature} Distribution')
            ax.legend()
            ax.grid(True, alpha=0.3)
            
            # Compute overlap metric (simple KL divergence approximation)
            legit_mean = legit_vals.mean()
            fraud_mean = fraud_vals.mean()
            legit_std = legit_vals.std()
            fraud_std = fraud_vals.std()
            
            # Cohen's d effect size
            pooled_std = np.sqrt((legit_std**2 + fraud_std**2) / 2)
            cohens_d = abs(legit_mean - fraud_mean) / pooled_std if pooled_std > 0 else 0
            
            # Add effect size annotation
            ax.text(0.05, 0.95, f"Cohen's d: {cohens_d:.2f}", 
                   transform=ax.transAxes, verticalalignment='top',
                   bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))
        
        # Hide unused subplots
        for idx in range(n_features, len(axes)):
            axes[idx].axis('off')
        
        plt.tight_layout()
        plt.savefig(save_path, dpi=150, bbox_inches='tight')
        print(f"✅ Distribution plots saved to '{save_path}'")
        
        # Print overlap summary
        print("\n📈 Overlap Analysis (Cohen's d effect size):")
        print("   < 0.5: Small effect (good overlap)")
        print("   0.5-0.8: Medium effect (moderate separation)")
        print("   > 0.8: Large effect (high separation - may be unrealistic)")
        
        plt.close()
    
    def compute_overlap_statistics(self):
        """
        Compute detailed overlap statistics for all numerical features.
        
        Returns:
            pd.DataFrame: Overlap statistics
        """
        print("\n" + "="*70)
        print("📊 DETAILED OVERLAP STATISTICS")
        print("="*70)
        
        numerical_features = self.df.select_dtypes(include=[np.number]).columns
        numerical_features = [f for f in numerical_features if f != 'is_fraud']
        
        stats = []
        
        for feature in numerical_features:
            legit_vals = self.legit_df[feature].dropna()
            fraud_vals = self.fraud_df[feature].dropna()
            
            # Basic statistics
            legit_mean = legit_vals.mean()
            fraud_mean = fraud_vals.mean()
            legit_std = legit_vals.std()
            fraud_std = fraud_vals.std()
            
            # Range overlap
            legit_min, legit_max = legit_vals.min(), legit_vals.max()
            fraud_min, fraud_max = fraud_vals.min(), fraud_vals.max()
            
            overlap_min = max(legit_min, fraud_min)
            overlap_max = min(legit_max, fraud_max)
            
            if overlap_max > overlap_min:
                overlap_range = overlap_max - overlap_min
                legit_range = legit_max - legit_min
                fraud_range = fraud_max - fraud_min
                overlap_pct = (overlap_range / min(legit_range, fraud_range)) * 100 if min(legit_range, fraud_range) > 0 else 0
            else:
                overlap_pct = 0
            
            # Cohen's d
            pooled_std = np.sqrt((legit_std**2 + fraud_std**2) / 2)
            cohens_d = abs(legit_mean - fraud_mean) / pooled_std if pooled_std > 0 else 0
            
            stats.append({
                'feature': feature,
                'legit_mean': legit_mean,
                'fraud_mean': fraud_mean,
                'diff_pct': ((fraud_mean - legit_mean) / legit_mean * 100) if legit_mean != 0 else 0,
                'cohens_d': cohens_d,
                'overlap_pct': overlap_pct,
                'separability': 'HIGH' if cohens_d > 0.8 else ('MEDIUM' if cohens_d > 0.5 else 'LOW')
            })
        
        stats_df = pd.DataFrame(stats).sort_values('cohens_d', ascending=False)
        
        print(stats_df.to_string(index=False))
        
        # Summary
        high_sep = (stats_df['cohens_d'] > 0.8).sum()
        medium_sep = ((stats_df['cohens_d'] > 0.5) & (stats_df['cohens_d'] <= 0.8)).sum()
        low_sep = (stats_df['cohens_d'] <= 0.5).sum()
        
        print(f"\n📊 Separability Summary:")
        print(f"   HIGH separation (d > 0.8):    {high_sep} features")
        print(f"   MEDIUM separation (0.5 < d ≤ 0.8): {medium_sep} features")
        print(f"   LOW separation (d ≤ 0.5):     {low_sep} features")
        
        if high_sep > len(stats_df) * 0.5:
            print("\n⚠️  WARNING: >50% of features have HIGH separability!")
            print("   This may indicate overly simplistic synthetic data.")
        else:
            print("\n✅ Feature overlap looks reasonable")
        
        return stats_df
    
    def run_comprehensive_cv(self, X, y, n_splits=5):
        """
        Run comprehensive cross-validation with multiple metrics.
        
        Args:
            X: Features
            y: Labels
            n_splits: Number of CV folds
            
        Returns:
            dict: CV results for multiple metrics
        """
        print("\n" + "="*70)
        print(f"🔄 COMPREHENSIVE {n_splits}-FOLD CROSS-VALIDATION")
        print("="*70)
        
        cv = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=42)
        
        metrics = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']
        results = {}
        
        for metric in metrics:
            scores = cross_val_score(
                self.pipeline.model, X, y, 
                cv=cv, scoring=metric, n_jobs=-1
            )
            results[metric] = {
                'scores': scores,
                'mean': scores.mean(),
                'std': scores.std()
            }
            print(f"\n{metric.upper()}:")
            print(f"   Scores: {scores}")
            print(f"   Mean: {scores.mean():.4f} (+/- {scores.std() * 2:.4f})")
        
        return results
    
    def generate_validation_report(self, X_train, X_test, y_train, y_test):
        """
        Generate a comprehensive validation report.
        
        Args:
            X_train, X_test, y_train, y_test: Train/test splits
            
        Returns:
            dict: Complete validation results
        """
        print("\n" + "="*70)
        print("🔍 GENERATING COMPREHENSIVE VALIDATION REPORT")
        print("="*70)
        
        report = {}
        
        # 1. Feature overlap analysis
        print("\n[1/5] Analyzing feature distributions...")
        self.plot_feature_distributions()
        report['overlap_stats'] = self.compute_overlap_statistics()
        
        # 2. Run all diagnostic tests
        print("\n[2/5] Running diagnostic tests...")
        report['diagnostics'] = self.pipeline.run_all_diagnostics(
            X_train, X_test, y_train, y_test
        )
        
        # 3. Cross-validation (if we have the full dataset)
        print("\n[3/5] Running cross-validation...")
        # Reconstruct full X, y for CV
        X_full = pd.concat([X_train, X_test])
        y_full = pd.concat([y_train, y_test])
        report['cv_results'] = self.run_comprehensive_cv(X_full, y_full)
        
        # 4. Summary
        print("\n[4/5] Generating summary...")
        report['summary'] = self._generate_summary(report)
        
        print("\n[5/5] Validation complete!")
        
        return report
    
    def _generate_summary(self, report):
        """Generate a summary of all validation results."""
        summary = {
            'data_quality': 'UNKNOWN',
            'leakage_risk': 'LOW',
            'model_performance': 'UNKNOWN',
            'recommendations': []
        }
        
        # Check shuffle test
        shuffle_auc = report['diagnostics']['shuffle_test']['roc_auc']
        if shuffle_auc > 0.6:
            summary['leakage_risk'] = 'HIGH'
            summary['recommendations'].append("⚠️ CRITICAL: Shuffle test indicates data leakage!")
        
        # Check feature separability
        high_sep_features = (report['overlap_stats']['cohens_d'] > 0.8).sum()
        total_features = len(report['overlap_stats'])
        
        if high_sep_features > total_features * 0.5:
            summary['data_quality'] = 'UNREALISTIC'
            summary['recommendations'].append("⚠️ Data has low overlap - increase feature noise/overlap")
        elif high_sep_features > total_features * 0.3:
            summary['data_quality'] = 'MODERATE'
            summary['recommendations'].append("⚡ Consider adding more edge cases for realism")
        else:
            summary['data_quality'] = 'REALISTIC'
        
        # Check model performance
        test_auc = report['diagnostics']['precision_recall']['average_precision']
        if test_auc > 0.98:
            summary['model_performance'] = 'SUSPICIOUSLY HIGH'
            summary['recommendations'].append("⚠️ Performance may be too good - verify data quality")
        elif test_auc > 0.85:
            summary['model_performance'] = 'EXCELLENT'
        elif test_auc > 0.70:
            summary['model_performance'] = 'GOOD'
        else:
            summary['model_performance'] = 'NEEDS IMPROVEMENT'
        
        # Check if single features dominate
        baseline_auc = report['diagnostics']['baseline_test']['roc_auc']
        if baseline_auc > 0.95:
            summary['recommendations'].append("⚠️ Single features are too powerful - add more noise")
        
        return summary


def main():
    """Main validation execution."""
    
    print("="*70)
    print("🔍 FRAUD DETECTION MODEL VALIDATION")
    print("="*70)
    
    # Load data
    print("\n📂 Loading dataset...")
    df = pd.read_csv(FILE_PATH)
    print(f"✅ Loaded {len(df):,} records")
    
    # Initialize and train pipeline
    print("\n🚀 Training model...")
    pipeline = FraudDetectionPipeline(model_type='xgboost', scale_features=True)
    
    X, y = pipeline.preprocess_data(df)
    X_train, X_test, y_train, y_test = pipeline.train(X, y, test_size=0.2, cross_validate=False)
    
    # Evaluate
    print("\n📊 Evaluating model...")
    results = pipeline.evaluate(X_test, y_test)
    
    # Run validation
    print("\n🔬 Running comprehensive validation...")
    validator = ModelValidator(pipeline, df)
    validation_report = validator.generate_validation_report(
        X_train, X_test, y_train, y_test
    )
    
    # Print final summary
    print("\n" + "="*70)
    print("📋 VALIDATION SUMMARY")
    print("="*70)
    
    summary = validation_report['summary']
    print(f"\n🎯 Data Quality:      {summary['data_quality']}")
    print(f"🔒 Leakage Risk:      {summary['leakage_risk']}")
    print(f"📈 Model Performance: {summary['model_performance']}")
    
    if summary['recommendations']:
        print("\n⚡ Recommendations:")
        for rec in summary['recommendations']:
            print(f"   {rec}")
    else:
        print("\n✅ All checks passed! Model looks good.")
    
    print("\n" + "="*70)
    print("✅ Validation complete!")
    print("="*70)
    
    return validation_report


if __name__ == "__main__":
    report = main()
