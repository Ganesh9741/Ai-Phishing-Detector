from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from detector import predict_email
from explain import (
    detect_keywords,
    detect_urls,
    explain_prediction,
)

app = FastAPI(
    title="AI Phishing Detector",
    version="2.0.0"
)

# Allow Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EmailRequest(BaseModel):
    text: str


@app.get("/")
def home():
    return {
        "message": "AI Phishing Detector API is Running 🚀"
    }


@app.post("/predict")
def predict(email: EmailRequest):

    prediction, confidence = predict_email(email.text)

    reasons = explain_prediction(email.text)

    keywords = detect_keywords(email.text)

    urls = detect_urls(email.text)

    # Calculate Risk Score
    if prediction == "Safe":
        risk = round(confidence * 0.5, 2)

    elif prediction == "Suspicious":
        risk = confidence

    else:
        risk = min(round(confidence + 10, 2), 100)

    return {
        "prediction": prediction,
        "confidence": confidence,
        "risk": risk,
        "reasons": reasons,
        "keywords": keywords,
        "urls": urls,
    }