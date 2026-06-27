from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

base_url = "/"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get(base_url, response_model=str)
def health_check() -> str:
    return "Server running!"

