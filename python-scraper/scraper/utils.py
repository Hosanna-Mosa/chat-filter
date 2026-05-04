import os
import csv
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from datetime import datetime

HEADERS = ["#", "Username", "Message", "Confidence Score", "Timestamp"]

def init_outputs(job_id, output_dir):
    job_dir = os.path.join(output_dir, job_id)
    os.makedirs(job_dir, exist_ok=True)
    
    excel_path = os.path.join(job_dir, "results.xlsx")
    csv_path = os.path.join(job_dir, "results.csv")
    
    # Initialize Excel
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Filtered Chat"
    
    header_fill = PatternFill("solid", start_color="1F4E79")
    header_font = Font(bold=True, color="FFFFFF")
    
    for col, header in enumerate(HEADERS, start=1):
        cell = ws.cell(row=1, column=col, value=header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")
        
    wb.save(excel_path)
    
    # Initialize CSV
    with open(csv_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(HEADERS)
        
    return excel_path, csv_path

def append_to_outputs(excel_path, csv_path, row_data):
    # Append to Excel
    wb = openpyxl.load_workbook(excel_path)
    ws = wb.active
    ws.append(row_data)
    wb.save(excel_path)
    
    # Append to CSV
    with open(csv_path, 'a', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(row_data)

import pandas as pd
def sort_results_by_user(excel_path):
    """Sort the final Excel file by Username and original order."""
    if not os.path.exists(excel_path):
        return
    try:
        df = pd.read_excel(excel_path)
        if "Username" in df.columns:
            df_sorted = df.sort_values(by=["Username", "#"])
            df_sorted.to_excel(excel_path, index=False)
            print(f"✅ Final Excel sorted by user: {excel_path}")
    except Exception as e:
        print(f"❌ Error during final Excel sorting: {e}")
