import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from routes.job_routes import job_bp

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
app.config["NODE_API_URL"] = os.getenv("NODE_API_URL", "http://localhost:5000")
app.config["OUTPUT_DIR"] = os.getenv("OUTPUT_DIR", "./outputs")
os.makedirs(app.config["OUTPUT_DIR"], exist_ok=True)

# NOTE: Model is now loaded on-demand in job_controller.py 
# to save RAM when no jobs are running.

# Register Blueprints
app.register_blueprint(job_bp, url_prefix="/api/scraper")

if __name__ == "__main__":
    app.run(port=8001, debug=False, host="0.0.0.0")
