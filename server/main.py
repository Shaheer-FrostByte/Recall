from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import services, routes

app = FastAPI()

AI_notes = ""

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get(routes.base_url)
def health_check():
    return "Server running!"


@app.post(routes.notes_url)
def make_notes(topic: str):
    global AI_notes
    AI_notes = services.get_notes_from_AI(topic=topic)
    return AI_notes

@app.post(routes.chat_url)
def chat_notes(messages: list[dict[str,str]]):
    message_list = services.chat_about_notes(message_list=messages, notes=AI_notes)
    return message_list


@app.get(routes.flash_cards_url)
def make_flash_cards():
    AI_flash_cards = services.get_flash_cards_from_AI(AI_notes)
    return AI_flash_cards


@app.get(routes.mcqs_url)
def make_mcqs():
    AI_mcqs = services.get_mcqs_from_AI(AI_notes)
    return AI_mcqs


@app.get(routes.questions_url)
def make_questions():
    AI_questions = services.get_questions_from_AI(AI_notes)
    return AI_questions
