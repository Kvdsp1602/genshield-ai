from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class InputData(BaseModel):
    failed_attempts: int
    location: str

@app.post("/predict")   # ✅ MUST be exactly /predict
def predict(data: InputData):
    failed_attempts = data.failed_attempts
    location = data.location

    if failed_attempts > 3 and location != "IN":
        return {"risk": "HIGH", "attack": "Brute Force"}
    elif failed_attempts > 2:
        return {"risk": "MEDIUM", "attack": "Suspicious"}
    else:
        return {"risk": "LOW", "attack": "Normal"}