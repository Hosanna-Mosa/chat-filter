# download_models.py
# ──────────────────
# Run this ONE TIME to download and save models locally.
# After this, no internet needed to run the scraper.
#
# Usage:
#   python download_models.py --model local    ← for Mac M1
#   python download_models.py --model vps      ← for Hostinger VPS
#   python download_models.py --model both     ← download both

import argparse
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODELS = {
    "local": {
        "hf_name":   "MoritzLaurer/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7",
        "save_path": "./saved_models/mdeberta",
        "label":     "mDeBERTa (High Accuracy - Used for Mac & VPS)",
        "size":      "~1.1 GB",
    },
}


def download(key):
    info = MODELS[key]
    print(f"\n{'─'*50}")
    print(f"📦  Model     : {info['label']}")
    print(f"🌐  Source    : {info['hf_name']}")
    print(f"📁  Save to   : {info['save_path']}")
    print(f"💾  Size      : {info['size']}")
    print(f"{'─'*50}")
    print("⏳  Downloading... (this may take a few minutes)\n")

    try:
        tokenizer = AutoTokenizer.from_pretrained(info["hf_name"])
        model     = AutoModelForSequenceClassification.from_pretrained(info["hf_name"])

        tokenizer.save_pretrained(info["save_path"])
        model.save_pretrained(info["save_path"])

        print(f"\n✅  Saved successfully → {info['save_path']}")

    except Exception as e:
        print(f"\n❌  Download failed: {e}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--model",
        choices=["local", "vps", "both"],
        default="local",
        help="Which model to download: local | vps | both"
    )
    args = parser.parse_args()

    if args.model == "both":
        download("local")
        download("vps")
    else:
        download(args.model)

    print("\n🎉  All done! You can now run the scraper without internet.\n")