import gc
import torch
from scraper.ai_config import load_model

# In-memory job store
jobs = {}
classifier = None  # None = model not in RAM

def get_or_load_classifier():
    """Load model into RAM only if not already loaded."""
    global classifier
    if classifier is None:
        print("⏳ No model in RAM — loading now (first job request)...")
        classifier = load_model()   # uses ai_config.py → ACTIVE_MODEL setting
        print("✅ Model loaded into RAM successfully")
    return classifier

def unload_model_if_no_jobs():
    """Unload model from RAM if no jobs are currently running."""
    global classifier
    active_jobs = [j for j in jobs.values() if j.get("status") == "running"]
    if len(active_jobs) == 0 and classifier is not None:
        print("🧹 No active jobs — unloading model from RAM...")
        classifier = None
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        print("✅ Model unloaded — RAM freed")
