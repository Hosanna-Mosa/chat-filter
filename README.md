# YouTube Live Chat Scraper → Excel

Scrape and filter YouTube live stream chat messages in real-time and save them to a styled `.xlsx` file. Three approaches included:

| Scraper | File | API Key? | Best For |
|---|---|---|---|
| **pytchat** | `scraper_pytchat.py` | ❌ Not needed | Quick start, personal use |
| **YouTube Data API v3** | `scraper_api.py` | ✅ Required | Production, reliable quota control |
| **AI Semantic Filter** | `scraper_ai_filter.py` | ❌ Not needed | Intelligent intent detection (e.g. Prayer Requests) |

---

## 📁 File Structure

```
yt_chat_scraper/
├── config.py             ← All settings here
├── ai_config.py          ← AI model settings
├── keywords.txt          ← One keyword per line
├── utils.py              ← Shared Excel + keyword helpers
├── scraper_pytchat.py    ← Approach 1: No API key
├── scraper_api.py        ← Approach 2: YouTube Data API v3
├── scraper_ai_filter.py  ← Approach 3: AI-based filtering
├── .env.example          ← Template for credentials
└── README.md
```

---

## ⚙️ Setup

### 1. Install dependencies

```bash
# Core dependencies
pip install pytchat openpyxl python-dotenv

# For API scraper
pip install google-api-python-client

# For AI scraper (requires more space)
pip install transformers torch
```

### 2. Configure credentials

**Option A — Use `.env` (Recommended):**
Copy `.env.example` to `.env` and fill in your details:
```bash
cp .env.example .env
```

**Option B — Edit `config.py` directly:**
Open `config.py` and update `STREAM_URL` and `API_KEY`.

---

## ▶️ Running

### Approach 1 — pytchat (no API key)
```bash
python scraper_pytchat.py
```

### Approach 2 — YouTube Data API v3
```bash
python scraper_api.py
```

### Approach 3 — AI Filter (Semantic)
```bash
python scraper_ai_filter.py
```

Press **Ctrl+C** to stop. The Excel file is saved live as messages arrive.

---

## 📊 Excel Output (`filtered_chat.xlsx`)

| # | Time | Username | Message |
|---|---|---|---|
| 1 | 14:30:05 | JohnDoe | Anyone winning the giveaway? |
| 2 | 14:30:12 | StreamFan | I have a question! |

- **Time column:** Shows the exact time the message was captured.
- Rows are **appended live** as matching messages arrive.
- Alternating row colors for readability.
- Column widths are auto-set; message column wraps long text.

---

## 🔑 Getting a YouTube Data API v3 Key (for `scraper_api.py`)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Go to **APIs & Services → Library** → search **YouTube Data API v3** → Enable it
4. Go to **APIs & Services → Credentials** → **Create Credentials → API Key**
5. Paste the key into your `.env` file as `YOUTUBE_API_KEY`.

> Free quota: **10,000 units/day**. Each chat poll costs ~5 units.

---

## ❓ Troubleshooting

| Problem | Fix |
|---|---|
| `pytchat` says stream not found | Make sure the stream is **currently live** |
| API key error (403) | Check your key is valid and the API is enabled |
| No messages being saved | Check your keywords — they might not match any chat messages |
| Excel file not updating | Make sure no other program has the file open |
