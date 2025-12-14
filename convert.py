import pandas as pd
import json
import os

print("--- College Predictor Data Converter ---")

# 1. Find the file
# We look for files ending in .csv or .xlsx that contain "college_data"
files = [f for f in os.listdir('.') if 'college_data' in f and (f.endswith('.csv') or f.endswith('.xlsx'))]

if not files:
    print("❌ Error: No file found! Make sure your file is named 'college_data.csv'.")
    exit()

# We pick the most likely correct file (CSV is preferred based on your upload)
filename = files[0]
print(f"📂 Found file: {filename}")

df = None

# 2. Read the file (Robust Mode)
try:
    if filename.endswith('.csv'):
        df = pd.read_csv(filename)
        print("✅ Read as CSV.")
    else:
        df = pd.read_excel(filename)
        print("✅ Read as Excel.")
except Exception as e:
    # If first try fails, try the other method (just in case extension is wrong)
    try:
        df = pd.read_csv(filename) if not filename.endswith('.csv') else pd.read_excel(filename)
        print("✅ Read successfully (using alternate method).")
    except Exception as e2:
        print(f"❌ Error reading file: {e2}")
        exit()

# 3. Process and Save
if df is not None:
    # Clean column names
    df.columns = df.columns.str.strip()
    
    # Verify Columns
    required = ['College', 'Branch', 'Quota', 'Category', 'Closing_Rank']
    missing = [col for col in required if col not in df.columns]
    
    if missing:
        print(f"❌ STOP: Your file is missing these columns: {missing}")
        print("Check your Excel sheet spelling!")
        exit()

    # Convert to JSON
    data_list = df.to_dict(orient='records')
    
    with open('data.json', 'w') as f:
        json.dump(data_list, f)

    print(f"🎉 Success! 'data.json' created with {len(data_list)} colleges.")
    print("👉 You can now open index.html")