from pydantic import BaseModel

class notes_schema(BaseModel):
    intro: str
    notes: str
    summary: str
    cheat_sheet: dict[str, list[str]]

class mcq(BaseModel):
    question: str
    options: list[str]
    answer: int

class mcqs_schema(BaseModel):
    mcqs: list[mcq]

class flash_card(BaseModel):
    front: str
    back: str

class flash_cards_schema(BaseModel):
    flash_cards: list[flash_card]