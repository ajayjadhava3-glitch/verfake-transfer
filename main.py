from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import base64
import io
import os
from model import load_model, model_summary, predict_image, predict_video

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

models_list = load_model()


@app.route('/api/healthz', methods=['GET'])
def healthz():
    return jsonify({
        'status': 'ok',
        'service': 'VeriFake API',
        'models_loaded': len(models_list)
    })


@app.route('/api/model_info', methods=['GET'])
def model_info():
    return jsonify({
        'ensemble': model_summary(models_list),
        'training_note': 'The live service uses pretrained detectors trained on large real/synthetic image datasets. Use scripts/train_detector.py with your own real/ai image folders for additional fine-tuning.'
    })


def image_to_base64(img_array):
    if img_array is None:
        return None
    img = Image.fromarray(img_array.astype('uint8'))
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return base64.b64encode(buf.getvalue()).decode()


def percent_confidence(confidence):
    confidence = float(confidence)
    if confidence <= 1:
        confidence *= 100
    return round(confidence, 1)


@app.route('/api/check_image', methods=['POST'])
def check_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file'}), 400

    if not models_list:
        return jsonify({'error': 'No AI models loaded'}), 503

    file = request.files['file']
    img = Image.open(file.stream).convert('RGB')

    verdict, confidence, reason, heatmap = predict_image(models_list, img)
    heatmap_b64 = image_to_base64(heatmap)

    return jsonify({
        'verdict': verdict,
        'confidence': percent_confidence(confidence),
        'reason': reason,
        'heatmap_base64': heatmap_b64
    })


@app.route('/api/check_video', methods=['POST'])
def check_video():
    if 'file' not in request.files:
        return jsonify({'error': 'No file'}), 400

    if not models_list:
        return jsonify({'error': 'No AI models loaded'}), 503

    file = request.files['file']
    temp_path = 'temp/video.mp4'
    os.makedirs('temp', exist_ok=True)
    file.save(temp_path)

    try:
        verdict, confidence, reason, heatmap = predict_video(models_list, temp_path)
        heatmap_b64 = image_to_base64(heatmap)
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

    return jsonify({
        'verdict': verdict,
        'confidence': percent_confidence(confidence),
        'reason': reason,
        'heatmap_base64': heatmap_b64
    })


if __name__ == '__main__':
    port = int(os.environ.get('PORT', '8080'))
    app.run(host='0.0.0.0', port=port)
