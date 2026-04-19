from PIL import Image
import cv2
import numpy as np
import torch
from scipy.special import softmax
from transformers import AutoProcessor, AutoModelForImageClassification

device = torch.device("cpu")

def load_model(path=None):
    models_info = []
    model_specs = [
        ("umm-maybe/ai-image-detector", "general-ai-detector", 0.4),
        ("Organika/sdxl-detector", "sdxl-detector", 0.35),
        ("Wvolf/ViT_Deepfake_Detection", "vit-deepfake-detector", 0.25),
    ]

    for model_name, model_id, weight in model_specs:
        try:
            model = AutoModelForImageClassification.from_pretrained(model_name).to(device)
            model.eval()
            processor = AutoProcessor.from_pretrained(model_name)
            labels = {int(k): v for k, v in model.config.id2label.items()}
            models_info.append({
                "name": model_name,
                "model": model,
                "processor": processor,
                "labels": labels,
                "id": model_id,
                "weight": weight,
            })
        except Exception as e:
            print(f"Error loading {model_name}: {e}")

    return models_info

def model_summary(models_info):
    return [
        {
            "id": m["id"],
            "name": m["name"],
            "weight": m["weight"],
            "labels": m["labels"],
        }
        for m in models_info
    ]

def normalize_model_probs(labels, probs):
    real_score = 0.0
    ai_score = 0.0

    for index, score in enumerate(probs):
        label = str(labels.get(index, "")).lower()
        score = float(score)
        if any(term in label for term in ["fake", "ai", "artificial", "synthetic", "generated", "deepfake", "sdxl"]):
            ai_score += score
        elif any(term in label for term in ["real", "human", "authentic", "natural"]):
            real_score += score

    if real_score == 0.0 and ai_score == 0.0 and len(probs) >= 2:
        real_score = float(probs[0])
        ai_score = float(probs[1])

    total = real_score + ai_score
    if total <= 0:
        return np.array([0.5, 0.5])

    return np.array([real_score / total, ai_score / total])

def image_to_pil(image):
    if isinstance(image, Image.Image):
        return image.convert("RGB")
    return Image.fromarray(image.astype("uint8")).convert("RGB")

def create_artifact_heatmap(image_pil):
    img_np = np.array(image_pil)
    img_resized = cv2.resize(img_np, (299, 299))
    gray = cv2.cvtColor(img_resized, cv2.COLOR_RGB2GRAY)
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    edges = np.absolute(laplacian)
    edges = cv2.GaussianBlur(edges, (9, 9), 0)
    normalized = cv2.normalize(edges, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
    heatmap = cv2.applyColorMap(normalized, cv2.COLORMAP_JET)
    orig_bgr = cv2.cvtColor(img_resized, cv2.COLOR_RGB2BGR)
    superimposed = cv2.addWeighted(orig_bgr, 0.65, heatmap, 0.35, 0)
    return cv2.cvtColor(superimposed, cv2.COLOR_BGR2RGB)

def predict_with_model(model_info, image_pil):
    inputs = model_info["processor"](images=image_pil, return_tensors="pt").to(device)
    with torch.no_grad():
        outputs = model_info["model"](**inputs)
    probs = softmax(outputs.logits.cpu().numpy(), axis=1)[0]
    normalized = normalize_model_probs(model_info["labels"], probs)
    return normalized

def build_reason(verdict, confidence, models_used):
    model_count = len(models_used)
    if verdict == "AI":
        if confidence >= 85:
            return f"{model_count} pretrained detectors strongly agree that the image contains synthetic or manipulated visual patterns."
        if confidence >= 65:
            return f"The ensemble leans AI-generated after comparing texture, compression, and generation artifacts across {model_count} detectors."
        return f"The ensemble slightly favors AI-generated, but the evidence is close. Treat this as a low-confidence result."
    if confidence >= 85:
        return f"{model_count} pretrained detectors strongly agree that the image looks consistent with authentic photography."
    if confidence >= 65:
        return f"The ensemble leans real after comparing the image against patterns learned from real and synthetic image datasets."
    return f"The ensemble slightly favors real, but the evidence is close. Treat this as a low-confidence result."

def predict_image(models_info, image):
    if not models_info:
        return "ERROR", 0.0, "No AI models are loaded.", None

    image_pil = image_to_pil(image)
    weighted_probs = []
    weights = []

    for model_info in models_info:
        try:
            weighted_probs.append(predict_with_model(model_info, image_pil) * model_info["weight"])
            weights.append(model_info["weight"])
        except Exception as e:
            print(f"Prediction error in {model_info['name']}: {e}")

    if not weighted_probs:
        return "ERROR", 0.0, "The AI models could not analyze this file.", None

    avg_probs = np.sum(weighted_probs, axis=0) / sum(weights)
    label_idx = int(np.argmax(avg_probs))
    verdict = "REAL" if label_idx == 0 else "AI"
    confidence = float(avg_probs[label_idx])
    reason = build_reason(verdict, confidence * 100, weighted_probs)

    try:
        heatmap = create_artifact_heatmap(image_pil)
    except Exception:
        heatmap = None

    return verdict, confidence, reason, heatmap

def extract_frames_from_video(video_path, max_frames=8):
    frames = []
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 1
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

    if total_frames > 0:
        frame_positions = np.linspace(0, max(0, total_frames - 1), max_frames, dtype=int)
        for frame_position in frame_positions:
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(frame_position))
            ret, frame = cap.read()
            if ret:
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frames.append(Image.fromarray(frame_rgb))
    else:
        interval = max(1, int(fps))
        count = 0
        while len(frames) < max_frames:
            ret, frame = cap.read()
            if not ret:
                break
            if count % interval == 0:
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frames.append(Image.fromarray(frame_rgb))
            count += 1

    cap.release()
    return frames

def predict_video(models_info, video_path):
    frames = extract_frames_from_video(video_path)
    if not frames:
        return "ERROR", 0, "Could not read video", None

    results = [predict_image(models_info, frame) for frame in frames]
    ai_scores = [confidence if verdict == "AI" else 1 - confidence for verdict, confidence, _, _ in results if verdict in ["AI", "REAL"]]

    if not ai_scores:
        return "ERROR", 0, "The AI models could not analyze the video frames.", None

    avg_ai_score = sum(ai_scores) / len(ai_scores)
    verdict = "AI" if avg_ai_score >= 0.5 else "REAL"
    confidence = avg_ai_score if verdict == "AI" else 1 - avg_ai_score
    ai_frames = sum(1 for score in ai_scores if score >= 0.5)
    reason = f"Analyzed {len(ai_scores)} sampled frames. {ai_frames} frames leaned AI-generated and {len(ai_scores) - ai_frames} leaned real."
    sample_heatmap = next((heatmap for _, _, _, heatmap in results if heatmap is not None), None)
    return verdict, confidence, reason, sample_heatmap
