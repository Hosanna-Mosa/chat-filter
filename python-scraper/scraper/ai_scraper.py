import pytchat
import time
import requests
from datetime import datetime
from scraper.ai_config import is_prayer_request
from scraper.utils import init_outputs, append_to_outputs, sort_results_by_user
from models.job_model import jobs, unload_model_if_no_jobs
import os
import signal
import threading
import re
from difflib import SequenceMatcher

# ─────────────────────────────────────────────────────────────────────
#  FUZZY SIMILARITY THRESHOLD (0.0 to 1.0)
#  0.80 = If two messages from the same user are 80%+ similar, skip it.
#  Lower = more aggressive deduplication.
#  Raise to 0.90 if you want only near-exact matches to be removed.
# ─────────────────────────────────────────────────────────────────────
SIMILARITY_THRESHOLD = 0.80

# Monkeypatch signal.signal to avoid "signal only works in main thread" error
_original_signal = signal.signal
def _signal_stub(sig, handler):
    if threading.current_thread() is threading.main_thread():
        return _original_signal(sig, handler)
    return None
signal.signal = _signal_stub

# ─────────────────────────────────────────────────────────────────────
#  NOISE WORDS — These are words that don't contain a prayer request.
#  If a message consists ENTIRELY of these words, it will be skipped.
# ─────────────────────────────────────────────────────────────────────
NOISE_WORDS = {
    "praise", "the", "lord", "tha", "hallelujah", "halleluyah", "alleluia",
    "amen", "ameen", "glory", "to", "god", "bless", "you", "vandanalu",
    "shalam", "shalom", "like", "sound", "pettandi", "nice", "good", 
    "ayya", "amma", "daddy", "sir", "daddy", "please", "plz", "ayya",
    "anna", "thank", "pastor", "dady", "ayya", "garu"
}

def _clean_message(raw: str) -> str:
    """Replace YouTube emoji text codes like :folded_hands: with [image]."""
    return re.sub(r':[\w\-]+:', '[image]', raw)

def _is_noise(message: str) -> bool:
    """
    Returns True if the message consists ONLY of noise words or emojis.
    """
    # 1. Strip [image] tags and punctuation
    clean_text = re.sub(r'\[image\]', ' ', message)
    clean_text = re.sub(r'[^\w\s]', ' ', clean_text).lower().strip()

    # 2. If no text left after removing emojis/punctuation, it's noise
    if not clean_text:
        return True

    # 3. Split into individual words
    words = clean_text.split()
    
    # 4. Check if the message is meaningful
    # If EVERY word in the message is a "noise" word, skip it.
    # (e.g. "Praise the Lord ayya" -> all these words are in our noise list)
    noise_count = sum(1 for w in words if w in NOISE_WORDS)
    
    if noise_count == len(words):
        return True
        
    # 5. Length check for remaining substance
    if len(clean_text) < 8:
        return True

    return False


def _is_fuzzy_duplicate(username: str, message: str, user_history: dict) -> bool:
    """
    Returns True if the same user has already sent a sufficiently
    similar message in this session (fuzzy match using difflib).

    Example:
      First message:  "please pray for our family"
      Later message:  "prayer for my family"
      Similarity ≈ 0.84 → DUPLICATE, skipped.
    """
    if username not in user_history:
        return False

    # Normalize message for comparison (lowercase, no punctuation)
    normalized = re.sub(r'[^\w\s]', '', message.lower()).strip()
    normalized = re.sub(r'\[image\]', '', normalized).strip()

    for prev in user_history[username]:
        ratio = SequenceMatcher(None, normalized, prev).ratio()
        if ratio >= SIMILARITY_THRESHOLD:
            return True
    return False


def _record_user_message(username: str, message: str, user_history: dict):
    """Store a normalized copy of message in the per-user history."""
    normalized = re.sub(r'[^\w\s]', '', message.lower()).strip()
    normalized = re.sub(r'\[image\]', '', normalized).strip()
    if username not in user_history:
        user_history[username] = []
    user_history[username].append(normalized)


def run_scraper(video_id, job_id, classifier, stop_flag, node_api_url, output_dir):
    print(f"🚀 Starting scraper for Job: {job_id}, Video: {video_id}")

    excel_path, csv_path = init_outputs(job_id, output_dir)

    # Per-user fuzzy duplicate history: { username: [normalized_msg1, ...] }
    user_message_history = {}

    try:
        chat = pytchat.create(video_id=video_id)
    except Exception as e:
        print(f"❌ Error connecting to YouTube: {e}")
        requests.patch(f"{node_api_url}/api/jobs/{job_id}", json={
            "status": "error",
            "message": f"Could not connect to live chat: {str(e)}"
        })
        if job_id in jobs:
            jobs[job_id]["status"] = "error"
        unload_model_if_no_jobs()
        return

    count = 0
    try:
        while chat.is_alive() and not stop_flag.is_set():
            for c in chat.get().sync_items():
                if stop_flag.is_set():
                    break

                username = c.author.name
                raw_message = c.message
                timestamp = datetime.now().isoformat()

                # STEP 1: Replace :emoji_name: codes with [image] tag
                message = _clean_message(raw_message)

                # STEP 2: Skip noise (pure emojis, praise-only, very short)
                if _is_noise(message):
                    continue

                # STEP 3: Fuzzy duplicate detection per user
                # Catches rephrased versions: "pray for my family" ≈ "prayer for our family"
                if _is_fuzzy_duplicate(username, message, user_message_history):
                    continue

                # STEP 4: AI classification
                is_prayer, confidence = is_prayer_request(classifier, message)

                if is_prayer:
                    count += 1
                    row_data = [count, username, message, f"{confidence:.4f}", timestamp]

                    # Record this message so future similar messages from this user are skipped
                    _record_user_message(username, message, user_message_history)

                    print(f"[#{count:04d}] 🙏 {username}: {message}")

                    append_to_outputs(excel_path, csv_path, row_data)

                    try:
                        requests.post(f"{node_api_url}/api/results/save", json={
                            "jobId": job_id,
                            "youtubeUrl": f"https://www.youtube.com/watch?v={video_id}",
                            "username": username,
                            "message": message,
                            "timestamp": timestamp,
                            "confidence": confidence
                        })
                    except Exception as e:
                        print(f"⚠ Error sending result to Node.js: {e}")

            time.sleep(0.5)

        status = "stopped" if stop_flag.is_set() else "done"
        print(f"🏁 Scraper for {job_id} finished with status: {status}")

        if job_id in jobs:
            jobs[job_id]["status"] = status

        requests.patch(f"{node_api_url}/api/jobs/{job_id}", json={
            "status": status,
            "stoppedAt": datetime.now().isoformat()
        })

    except Exception as e:
        print(f"❌ Scraper loop error for {job_id}: {e}")
        if job_id in jobs:
            jobs[job_id]["status"] = "error"
        requests.patch(f"{node_api_url}/api/jobs/{job_id}", json={
            "status": "error",
            "message": str(e)
        })
    finally:
        # Final cleanup: Sort the Excel file by user before closing
        sort_results_by_user(excel_path)
        unload_model_if_no_jobs()
