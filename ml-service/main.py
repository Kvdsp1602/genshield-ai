from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS FIX
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔹 ML Prediction API
@app.post("/predict")
def predict(data: dict):
    failed_attempts = data.get("failed_attempts", 0)
    location = data.get("location", "IN")

    if failed_attempts > 3 and location != "IN":
        return {
            "risk": "HIGH",
            "attack": "Brute Force / Suspicious Login"
        }
    elif failed_attempts > 2:
        return {
            "risk": "MEDIUM",
            "attack": "Suspicious Activity"
        }
    else:
        return {
            "risk": "LOW",
            "attack": "Normal"
        }

# 🔥 GENAI PLAYBOOK GENERATOR
@app.post("/generate-playbook")
def generate_playbook(data: dict):
    attack = data.get("attack", "Unknown")

    # Simulated GenAI response (hackathon friendly)
    return {
        "playbook": f"""
🚨 Incident Response Playbook for {attack}

1. Immediately block the suspicious IP address.
2. Force password reset for affected user accounts.
3. Enable multi-factor authentication (MFA).
4. Check system logs for unusual activity.
5. Notify security team and escalate if needed.
6. Apply relevant security patches.
7. Monitor system for further suspicious behavior.
"""
    }