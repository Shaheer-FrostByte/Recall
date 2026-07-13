from pydantic import BaseModel, Field

class Notes_Schema(BaseModel):
    intro: str = Field(..., description="Introduction : Give the definition, brief explanation of the topic and what you're going to cover in the study-guide.")
    study_guide: str = Field(..., description="Detailed Study-Guide : Make a detailed study guide for the topic using different headings and paragraphs for each of the subtopics (if applicable). Use bullet points, lists and short examples where possible to improve understanding for students.")
    summary: str = Field(..., description="A Summary of the Study-Guide : A summary of the whole study-guide. The summary includes all the important points discussed in the study-guide and a reminder of everything discussed in the detailed study-guide. It should be enough for the students to revise the topic from.")
    cheat_sheet: dict[str, list[str]] = Field(..., description="Cheat Sheet : A cheat sheet made from the detailed study-guide (in the form of a table or bullet points, whichever is better). It should contain all the concepts, definitions, etc important to understand for the topic.")

class Flash_Card(BaseModel):
    front: str
    back: str

class Flash_Cards_Schema(BaseModel):
    flash_cards: list[Flash_Card]

class MCQ(BaseModel):
    question: str
    options: list[str]
    answer: int

class MCQs_Schema(BaseModel):
    mcqs: list[MCQ]

class Questions_Schema(BaseModel):
    questions: list[str]