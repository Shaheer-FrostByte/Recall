from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import services

app = FastAPI()

base_url = "/"
notes_url = "/notes"
flash_cards_url = "/notes/flash_cards"
mcqs_url = "/notes/mcqs"
questions_url = "/notes/qs"

AI_notes = ""

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get(base_url)
def health_check():
    return "Server running!"


@app.post(notes_url)
def make_notes(topic: str):
    global AI_notes
    AI_notes = services.get_notes_from_AI(topic=topic)
    return AI_notes


@app.get(flash_cards_url)
def make_flash_cards():
    AI_flash_cards = services.get_flash_cards_from_AI(AI_notes)
    return AI_flash_cards


@app.get(mcqs_url)
def make_mcqs():
    AI_mcqs = services.get_mcqs_from_AI(AI_notes)
    return AI_mcqs


@app.get(questions_url)
def make_questions():
    AI_questions = services.get_questions_from_AI(AI_notes)
    return AI_questions
