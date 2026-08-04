from pydantic import BaseModel, Field

desc = f'''
A complete study guide in markdown, containing exactly four
sections in this order, using '##' headings:
1. Introduction (~10% of total length) — definition, brief
   context, and what the guide will cover.
2. Detailed Study Guide (~55-60% of total length) — the main
   body, broken into '###' subheadings per subtopic, using bullet
   points and short examples. This should be the largest section
   by a clear margin.
3. Summary (~15-20% of total length) — a condensed recap of
   every major point from the Detailed Study Guide, dense enough
   for quick revision.
4. Cheat Sheet (~10-15% of total length) — key terms,
   definitions, and facts as a markdown table or compact bullet
   list, for at-a-glance lookup.
Proportions should scale naturally with topic complexity —
these percentages are a guide, not a rigid requirement.
'''

class Study_Guide_Schema(BaseModel):
    study_guide: str = Field(..., min_length=3500, description=desc)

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

class study_kits(BaseModel):
    id: int = None
    topic: str = None
    study_guide: str = None
    flash_cards: str = None
    mcqs: str = None
    qs: str = None
    message_list: list = None

