"""
ai_config.py
─────────────
Central place to configure and switch AI models.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 HOW TO DOWNLOAD MODELS (do this ONE TIME only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Step 1 — Install libraries (run in terminal):
      pip install transformers torch sentencepiece protobuf

  Step 2 — Download the model you need:
      python download_models.py --model local    ← Mac M1 (you are here now)
      python download_models.py --model both     ← download both at once

  Step 3 — Models get saved here in your project:
      saved_models/
      └── mdeberta/   ← High accuracy model (~1.1 GB)

  Step 4 — Done! No internet needed after this.
           The scraper always loads from saved_models/ folder.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 HOW TO SWITCH MODELS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Just change ACTIVE_MODEL below. Nothing else to touch.

  "local"   → ./saved_models/mdeberta
              mDeBERTa-v3-base-xnli-multilingual-nli-2mil7
              Best accuracy. Used on both Mac M1 and VPS.

  "custom"  → Any HuggingFace model ID or local path.
              For future experimentation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 WHEN YOU DEPLOY TO VPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Upload saved model from Mac to VPS:
      scp -r ./saved_models/mdeberta/ root@YOUR_VPS_IP:/path/to/project/saved_models/mdeberta/

  "local" profile is used everywhere — Mac and VPS both.
  No need to change ACTIVE_MODEL ever.
"""

from transformers import pipeline
import os

# ─────────────────────────────────────────────────────────────
#  "local" profile is used everywhere — Mac and VPS both.
#  No need to change ACTIVE_MODEL ever.
# ─────────────────────────────────────────────────────────────
ACTIVE_MODEL = "local"

# ─────────────────────────────────────────────────────────────
#  Model definitions
#  "name" = local folder path (after download_models.py is run)
# ─────────────────────────────────────────────────────────────
MODEL_REGISTRY = {
    "local": {
        "name":            "./saved_models/mdeberta",
        "hf_fallback":     "MoritzLaurer/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7",
        "description":     "High accuracy | mDeBERTa-v3-base-xnli",
        "recommended_for": "Mac M1 / local development",
        "size":            "~1.1 GB",
    },
    "vps": {
        "name":            "./saved_models/minilm",
        "hf_fallback":     "MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli",
        "description":     "Faster & lighter | multilingual-MiniLMv2",
        "recommended_for": "Hostinger KVM 2 VPS (CPU only)",
        "size":            "~450 MB",
    },
    "custom": {
        # To use a custom model:
        #   Set "name" to a HuggingFace model ID  e.g. "facebook/bart-large-mnli"
        #   OR  set "name" to a local folder path e.g. "./saved_models/mymodel"
        "name":            "YOUR_CUSTOM_MODEL_HERE",
        "hf_fallback":     None,
        "description":     "Your custom model",
        "recommended_for": "Experimentation",
        "size":            "Unknown",
    },
}

# ─────────────────────────────────────────────────────────────
#  Prayer request detection settings
# ─────────────────────────────────────────────────────────────

# The label the NLI model compares against.
# You can also try: "This person needs prayer" or add Telugu/Hindi phrase.
PRAYER_HYPOTHESIS = "This person is asking for prayer or sharing a prayer request."

# Confidence threshold: 0.0 to 1.0
# 0.6 = good starting point
# Raise to 0.75+ if too many unrelated messages are being caught
# Lower to 0.5  if real prayer requests are being missed
CONFIDENCE_THRESHOLD = 0.80


# ─────────────────────────────────────────────────────────────
#  Internal helpers — no need to edit below this line
# ─────────────────────────────────────────────────────────────

def _resolve_model_name(model_info: dict) -> str:
    """
    Returns the model path to load from.
    - If saved_models/ folder exists → load from local folder (no internet)
    - If not found locally → fall back to HuggingFace download automatically
    """
    local_path  = model_info["name"]
    hf_fallback = model_info.get("hf_fallback")

    # Check if local saved folder exists and has files inside
    if os.path.isdir(local_path) and os.listdir(local_path):
        print(f"📁  Loading from local folder : {local_path}")
        return local_path
    else:
        if hf_fallback:
            print(f"⚠   Local folder '{local_path}' not found or empty.")
            print(f"🌐  Falling back to HuggingFace download: {hf_fallback}")
            print(f"💡  Tip: Run  python download_models.py --model {ACTIVE_MODEL}")
            print(f"       to save the model locally and avoid future downloads.\n")
            return hf_fallback
        else:
            raise FileNotFoundError(
                f"Local model folder '{local_path}' not found "
                f"and no HuggingFace fallback is set for '{ACTIVE_MODEL}' model. "
                f"Please set a valid model name in MODEL_REGISTRY."
            )


def load_model():
    """
    Load and return the NLI classifier pipeline.
    Call this ONCE at startup — model stays in memory while scraper runs.

    Automatically uses local saved_models/ folder if available.
    Falls back to HuggingFace download if local folder is missing.
    """
    if ACTIVE_MODEL not in MODEL_REGISTRY:
        raise ValueError(
            f"Unknown ACTIVE_MODEL '{ACTIVE_MODEL}'. "
            f"Choose from: {list(MODEL_REGISTRY.keys())}"
        )

    model_info = MODEL_REGISTRY[ACTIVE_MODEL]

    print(f"\n{'─' * 50}")
    print(f"🤖  AI Model Config")
    print(f"{'─' * 50}")
    print(f"🔧  Profile   : {ACTIVE_MODEL}")
    print(f"📝  Model     : {model_info['description']}")
    print(f"💡  Best for  : {model_info['recommended_for']}")
    print(f"💾  Size      : {model_info['size']}")
    print(f"{'─' * 50}\n")

    model_name = _resolve_model_name(model_info)

    # device=-1  → CPU (works everywhere)
    # device=0   → GPU (if you have NVIDIA GPU)
    # On Mac M1, MPS (Apple Silicon) is used automatically by transformers
    classifier = pipeline(
        "zero-shot-classification",
        model=model_name,
        device=-1,
    )

    return classifier


def is_prayer_request(classifier, message: str) -> bool:
    """
    Returns True if the message is likely a prayer request.

    How it works:
      - Sends the comment to the NLI model
      - Model compares it against "prayer request" vs "general comment"
      - If "prayer request" wins with score >= CONFIDENCE_THRESHOLD → True

    Example results:
      "Please pray for my mother, she is sick"  → True  ✅
      "This worship song is amazing!"           → False ❌
      "Hallelujah praise God"                   → False ❌ (praise, not request)
      "Lord please heal my son"                 → True  ✅
    """
    try:
        result = classifier(
            message,
            candidate_labels=["prayer request", "general comment"],
            hypothesis_template="{}",
        )

        # result structure:
        # {
        #   'labels': ['prayer request', 'general comment'],
        #   'scores': [0.87, 0.13]
        # }
        top_label = result["labels"][0]
        top_score = result["scores"][0]

        is_prayer = (top_label == "prayer request") and (top_score >= CONFIDENCE_THRESHOLD)

        return is_prayer, top_score

    except Exception as e:
        print(f"⚠   AI error on message: {e}")
        return False, 0.0
