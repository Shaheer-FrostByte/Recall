from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from wiki import get_notes

app = FastAPI()

base_url = "/"
notes_url = "/notes"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get(base_url, response_model=dict)
def health_check() -> dict:
    return {"message":"Server running!"}

@app.post(notes_url)
def notes(topic: str):
    return get_notes(topic)