from flask import Blueprint, request, current_app
from controllers import job_controller

job_bp = Blueprint("job_bp", __name__)

@job_bp.route("/start", methods=["POST"])
def start():
    data = request.json
    node_api_url = current_app.config["NODE_API_URL"]
    output_dir = current_app.config["OUTPUT_DIR"]
    return job_controller.start_job(data, node_api_url, output_dir)

@job_bp.route("/stop/<job_id>", methods=["POST"])
def stop(job_id):
    return job_controller.stop_job(job_id)

@job_bp.route("/status/<job_id>", methods=["GET"])
def status(job_id):
    return job_controller.get_job_status(job_id)

@job_bp.route("/export/<job_id>", methods=["GET"])
def export(job_id):
    output_dir = current_app.config["OUTPUT_DIR"]
    return job_controller.export_job(job_id, output_dir)
