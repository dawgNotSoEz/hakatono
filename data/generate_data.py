import pandas as pd
import numpy as np
import random
from faker import Faker

fake = Faker()

TOTAL_APP=100000
FRAUD_RATE=0.2
MIN_FRAUD= int(TOTAL_APP * FRAUD_RATE)
MAX_LEGIT= TOTAL_APP - MIN_FRAUD
institutions = ['IIT Bombay', 'VIT Vellore', 'Amity University', 'Delhi University', 'Manipal Institute of Technology', 'SRM University']
def create_legit_app():
    """Generates a dictionary representing a single legitimate loan application."""
    return {
        'name': fake.name(),
        'email': fake.email(),
        'loan_amount': round(random.uniform(50000, 500000), 2),
        'institution': random.choice(institutions),
        'typing_speed_wpm': random.randint(35, 60),
        'error_rate_percent': round(random.uniform(5, 20), 2),
        'hesitation_time_ms': random.randint(1000, 5000),
        'copy_paste_count': random.randint(0, 2),
        'form_completion_time_sec': random.randint(300, 900),
        'ip_changes': random.randint(0, 1),
        'device_changes': random.randint(0, 1),
        'ocr_confidence': round(random.uniform(0.75, 0.99), 2),
        'document_quality': round(random.uniform(0.70, 0.99), 2),
        'is_fraud': 0  # 0 for legitimate
    }

def create_fraudulent_app():
    """Generates a dictionary representing a single fraudulent loan application."""
    return {
        'name': fake.name(),
        'email': fake.email(),
        'loan_amount': round(random.uniform(50000, 500000), 2),
        'institution': random.choice(institutions),
        'typing_speed_wpm': random.randint(35, 60),
        'error_rate_percent': round(random.uniform(5, 20), 2),
        'hesitation_time_ms': random.randint(1000, 5000),
        'copy_paste_count': random.randint(0, 2),
        'form_completion_time_sec': random.randint(300, 900),
        'ip_changes': random.randint(0, 1),
        'device_changes': random.randint(0, 1),
        'ocr_confidence': round(random.uniform(0.75, 0.99), 2),
        'document_quality': round(random.uniform(0.70, 0.99), 2),
        'is_fraud': 1  # 1 for fraudulent
    }

print("Generating synthetic loan application data...")
# --- Generate the Data ---
print(f"Generating {MAX_LEGIT} legitimate applications...")
legit_apps = [create_legit_app() for _ in range(MAX_LEGIT)]

print(f"Generating {MIN_FRAUD} fraudulent applications...")
fraud_apps = [create_fraudulent_app() for _ in range(MIN_FRAUD)]

# --- Combine, Shuffle, and Create DataFrame ---
all_apps = legit_apps + fraud_apps

# Convert the list of dictionaries to a pandas DataFrame
df = pd.DataFrame(all_apps)

# Shuffle the DataFrame to mix the records randomly
df = df.sample(frac=1).reset_index(drop=True)

# --- Save to CSV ---
output_filename = 'loan_applications_dataset.csv'
df.to_csv(output_filename, index=False)

print("\n--- Data Generation Complete! ---")
print(f"Total applications generated: {len(df)}")
print(f"Fraudulent applications: {df['is_fraud'].sum()}")
print(f"Legitimate applications: {len(df) - df['is_fraud'].sum()}")
print(f"\nDataset saved to '{output_filename}'")

# Display the first 5 rows of the generated data
print("\n--- Sample of Generated Data ---")
print(df.head())
