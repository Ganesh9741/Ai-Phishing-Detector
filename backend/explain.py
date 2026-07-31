import re

# Common phishing keywords
PHISHING_KEYWORDS = [
    "verify",
    "password",
    "account",
    "login",
    "urgent",
    "click",
    "bank",
    "reward",
    "lottery",
    "winner",
    "claim",
    "gift",
    "security",
    "confirm",
    "invoice",
]


def detect_keywords(text: str):
    text = text.lower()

    detected = []

    for keyword in PHISHING_KEYWORDS:
        if keyword in text:
            detected.append(keyword)

    return detected


def detect_urls(text: str):
    pattern = r"https?://\S+|www\.\S+"

    return re.findall(pattern, text)


def explain_prediction(text: str):

    reasons = []

    lower = text.lower()

    if detect_urls(text):
        reasons.append("Suspicious URL detected")

    if any(word in lower for word in ["urgent", "immediately", "asap"]):
        reasons.append("Urgent language detected")

    if any(word in lower for word in ["verify", "confirm", "login"]):
        reasons.append("Account verification request")

    if any(word in lower for word in ["reward", "winner", "lottery", "prize"]):
        reasons.append("Prize or reward scam language")

    if any(word in lower for word in ["password", "bank", "credit card"]):
        reasons.append("Sensitive information requested")

    if len(reasons) == 0:
        reasons.append("No obvious phishing indicators detected")

    return reasons