from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import services, routes, schema, db

app = FastAPI()

study_kit = schema.study_kits()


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
    global study_kit
    study_kit.topic = topic
    study_kit.study_guide = services.get_notes_from_AI(topic=topic)
    return study_kit.study_guide


@app.post(routes.chat_url)
def chat_notes(messages: list[dict[str, str]]):
    global study_kit
    study_kit.message_list = messages
    message_list = services.chat_about_notes(
        message_list=messages, notes=study_kit.study_guide)
    return message_list


@app.get(routes.flash_cards_url)
def make_flash_cards():
    global study_kit
    study_kit.flash_cards = services.get_flash_cards_from_AI(
        study_kit.study_guide)
    return study_kit.flash_cards


@app.get(routes.mcqs_url)
def make_mcqs():
    global study_kit
    study_kit.mcqs = services.get_mcqs_from_AI(study_kit.study_guide)
    return study_kit.mcqs


@app.get(routes.questions_url)
def make_questions():
    global study_kit
    study_kit.qs = services.get_questions_from_AI(study_kit.study_guide)
    return study_kit.qs


@app.get(routes.load_topics_url)
def load_topics():
    rows = db.load_topics()
    return rows


@app.post(routes.create_study_kit_url)
def create_study_kit(topic: str, study_guide: str):
    id = db.create_study_kit(study_kit.topic, study_kit.study_guide)
    return id


@app.get(routes.load_study_kit_url)
def load_study_kit(id: int):
    study_kit = db.load_study_kit(id)
    return study_kit


@app.put(routes.update_study_kit_url)
def update_study_kit(study_kit: schema.study_kits):
    db.update_study_kit(study_kit)


@app.delete(routes.delete_study_kit_url)
def delete_study_kit():
    db.delete_study_kit(id)
