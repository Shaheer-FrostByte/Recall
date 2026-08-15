from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import services, routes, schema, db

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

db.db_init()


def get_kit(kit_id: int):
    kit = db.load_study_kit(kit_id)
    if kit is None:
        raise HTTPException(status_code=404, detail=f"No study kit with id {kit_id}")
    return kit


@app.get(routes.base_url)
def health_check():
    return "Server running!"


@app.post(routes.notes_url)
def make_notes(topic: str):
    study_guide = services.get_notes_from_AI(topic=topic)
    kit_id = db.create_study_kit(topic=topic, study_guide=study_guide)
    return {"id":kit_id, "topic":topic, "study_guide":study_guide}


@app.post(routes.chat_url)
def chat_notes(kit_id: int, messages: list[dict[str, str]]):
    kit = get_kit(kit_id=kit_id)
    message_list = services.chat_about_notes(message_list=messages, notes=kit["study_guide"])
    kit["message_list"] = messages + [message_list]
    db.update_study_kit(sk=kit)
    return message_list


@app.get(routes.flash_cards_url)
def make_flash_cards(kit_id: int):
    kit = get_kit(kit_id=kit_id)
    flash_cards = services.get_flash_cards_from_AI(kit["study_guide"])
    kit["flash_cards"] = flash_cards
    db.update_study_kit(sk=kit)
    return flash_cards


@app.get(routes.mcqs_url)
def make_mcqs(kit_id: int):
    kit = get_kit(kit_id=kit_id)
    mcqs = services.get_mcqs_from_AI(kit["study_guide"])
    kit["mcqs"] = mcqs
    db.update_study_kit(sk=kit)
    return mcqs


@app.get(routes.questions_url)
def make_questions(kit_id: int):
    kit = get_kit(kit_id=kit_id)
    qs = services.get_questions_from_AI(kit["study_guide"])
    kit["qs"] = qs
    db.update_study_kit(sk=kit)
    return qs


@app.post(routes.grade_qs_url)
def grade_qs(kit_id: int, qa_list: list[schema.qs_and_as]):
    kit = get_kit(kit_id=kit_id)
    AI_grades = services.grade_qs(study_guide=kit["study_guide"], qa_list=qa_list)
    return AI_grades


@app.get(routes.load_topics_url)
def load_topics():
    rows = db.load_topics()
    return [{"id":row[0], "topic": row[1]} for row in rows]


# @app.post(routes.create_study_kit_url)
# def create_study_kit(topic: str, study_guide: str):
#     id = db.create_study_kit(study_kit.topic, study_kit.study_guide)
#     return id


@app.get(routes.load_study_kit_url)
def load_study_kit(kit_id: int):
    return get_kit(kit_id=kit_id)


@app.put(routes.update_study_kit_url)
def update_study_kit(study_kit: schema.study_kits):
    db.update_study_kit(study_kit.model_dump())


@app.delete(routes.delete_study_kit_url)
def delete_study_kit(kit_id: int):
    get_kit(kit_id=kit_id)
    db.delete_study_kit(kit_id=kit_id)
    return {"deleted": kit_id}
