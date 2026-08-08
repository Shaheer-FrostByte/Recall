from pydantic import BaseModel, Field

class Flash_Card(BaseModel):
    front: str = Field(...)
    back: str = Field(...)

class Flash_Cards_Schema(BaseModel):
    flash_cards: list[Flash_Card] = Field(..., min_length=10, max_length=20)

class MCQ(BaseModel):
    question: str = Field(...)
    options: list[str] = Field(..., min_length=4, max_length=4)
    answer: int = Field(...)

class MCQs_Schema(BaseModel):
    mcqs: list[MCQ] = Field(..., min_length=15, max_length=30)

class Questions_Schema(BaseModel):
    questions: list[str] = Field(..., min_length=3, max_length=7)

class qs_and_as(BaseModel):
    question: str
    answer: str

class Questions_Grade(BaseModel):
    questions: str
    answers: str
    marks: int = Field(..., ge=1, le=10)
    remarks: str

class Questions_Grade_Schema(BaseModel):
    qa_grades: list[Questions_Grade]

class study_kits(BaseModel):
    id: int = None
    topic: str = None
    study_guide: str = None
    flash_cards: str = None
    mcqs: str = None
    qs: str = None
    message_list: list = None

