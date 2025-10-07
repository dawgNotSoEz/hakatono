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
