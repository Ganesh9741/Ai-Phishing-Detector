import joblib

# Load trained model
model = joblib.load("model.pkl")
vectorizer = joblib.load("vectorizer.pkl")


def predict_email(text: str):
    """
    Predict whether an email is Safe, Suspicious or Phishing.
    """

    X = vectorizer.transform([text])

    prediction = model.predict(X)[0]

    probability = model.predict_proba(X)[0]

    phishing_probability = probability[1] * 100

    confidence = round(phishing_probability, 2)

    # Decision thresholds
    if confidence >= 80:
        result = "Phishing"

    elif confidence >= 55:
        result = "Suspicious"

    else:
        result = "Safe"

    return result, confidence