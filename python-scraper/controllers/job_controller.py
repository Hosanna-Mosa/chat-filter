import threading
import os
from flask import jsonify, send_from_directory
from models.job_model import jobs, get_or_load_classifier, unload_model_if_no_jobs
from scraper.ai_scraper import run_scraper

def start_job(data, node_api_url, output_dir):
    job_id = data.get("job_id")
    video_id = data.get("video_id")
    name = data.get("name")
    
    if not job_id or not video_id:
        return jsonify({"success": False, "error": "Missing job_id or video_id"}), 400
        
    if job_id in jobs and jobs[job_id]["status"] == "running":
        return jsonify({"success": False, "error": "Job already running"}), 400
        
    # Load model only when needed
    classifier = get_or_load_classifier()

    stop_flag = threading.Event()
    thread = threading.Thread(
        target=run_scraper,
        args=(video_id, job_id, classifier, stop_flag, node_api_url, output_dir)
    )
    thread.daemon = True
    
    jobs[job_id] = {
        "status": "running",
        "thread": thread,
        "stop_flag": stop_flag,
        "name": name
    }
    
    thread.start()
    
    return jsonify({"success": True, "job_id": job_id})

def stop_job(job_id):
    if job_id not in jobs:
        return jsonify({"success": False, "error": "Job not found"}), 404
        
    if jobs[job_id]["status"] != "running":
        return jsonify({"success": False, "error": "Job is not running"}), 400
        
    jobs[job_id]["stop_flag"].set()
    jobs[job_id]["status"] = "stopped"
    
    # Check if we can unload model
    unload_model_if_no_jobs()
    
    return jsonify({"success": True})

def get_job_status(job_id):
    if job_id not in jobs:
        return jsonify({"success": False, "error": "Job not found"}), 404
        
    return jsonify({
        "success": True,
        "status": jobs[job_id]["status"]
    })

import pandas as pd

def export_job(job_id, output_dir):
    job_dir = os.path.join(output_dir, job_id)
    original_file = os.path.join(job_dir, "results.xlsx")
    sorted_file = os.path.join(job_dir, "results_grouped_by_user.xlsx")
    
    if not os.path.exists(original_file):
        return jsonify({"success": False, "error": "Results not found"}), 404
    
    try:
        # Load the data
        df = pd.read_excel(original_file)
        
        # Sort by Username (Column 1) and then original order (#) (Column 0)
        # This keeps each user's messages together and in order.
        if "Username" in df.columns:
            df_sorted = df.sort_values(by=["Username", "#"])
            
            # Save sorted version
            df_sorted.to_excel(sorted_file, index=False)
            return send_from_directory(job_dir, "results_grouped_by_user.xlsx", as_attachment=True)
        else:
            # Fallback if column names are unexpected
            return send_from_directory(job_dir, "results.xlsx", as_attachment=True)
            
    except Exception as e:
        print(f"❌ Error sorting Excel for export: {e}")
        # Fallback to original unsorted file on error
        return send_from_directory(job_dir, "results.xlsx", as_attachment=True)
