from flask import Flask, jsonify, send_from_directory
import json
import os

app = Flask(__name__, static_folder='../frontend', static_url_path='')

# def load_json(file_name):
#     path = os.path.join(os.path.dirname(__file__), file_name)
#     with open(path, "r", encoding="utf-8") as f:
#         return json.load(f)

# @app.route("/")
# def get_cars():
#     try:
#         with open('./cars.json', 'r') as f:
#             data = json.load(f)
#         return jsonify(data)
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# Serve frontend
# @app.route("/")
# def serve_frontend():
#     return send_from_directory(app.static_folder, 'index.html')

# if __name__ == "__main__":
#     app.run(debug=True)

with open("cars.json") as f:
    cars = json.load(f)

# Route for dashboard HTML
@app.route('/')
def dashboard():
    return send_from_directory('../frontend', 'index.html')

# Routes for static files (CSS / JS)
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('../frontend', filename)

# Optional API route
@app.route('/api/cars')
def get_cars():
    return jsonify(cars)

if __name__ == "__main__":
    app.run(debug=True, port=3000)