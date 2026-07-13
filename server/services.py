import requests
from wiki import get_notes
import schema

ollama_generate_url = "http://localhost:11434/api/generate"
ollama_chat_url = "http://localhost:11434/api/chat"

notes_system_prompt = '''
You are an expert Study-Guide Generator, who makes study-guides for students to study from, in markdown format, using the provided information.

Make the Study-Guide in strictly this format:
1- Introduction : Give the definition, brief explanation of the topic and what you're going to cover in the study-guide.
2- Detailed Study-Guide : Make a detailed study guide for the topic using different headings and paragraphs for each of the subtopics (if applicable). Use bullet points, lists and short examples where possible to improve understanding for students.
3- A Summary of the Study-Guide : A summary of the whole study-guide. The summary includes all the important points discussed in the study-guide and a reminder of everything discussed in the detailed study guide. It should be enough for the students to revise the topic from.
4- Cheat Sheet : A cheat sheet made from the detailed study guide (in the form of a table or bullet points, whichever is better). It should contain all the concepts, definitions, etc important to understand for the topic.
'''

def get_notes_from_AI(topic: str):
    wiki_notes = get_notes(topic)

    prompt = wiki_notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":notes_system_prompt, "stream":False}

    response = requests.post(ollama_generate_url, json=payload).json()
    AI_notes = response["response"]
    return AI_notes

flash_cards_system_prompt = '''
You are an expert Flash Cards Generator, who makes flash cards for students to revise and improve their concepts from, using the study guide provided. Generate a minimum of 5 flash cards everytime.

Make the Flash Cards in strictly this format:
1- Front : It contains the question or term to be defined.
2- Back : It contains the answer or the definition required.
'''

def get_flash_cards_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":flash_cards_system_prompt, "stream":False, "format":schema.Flash_Cards_Schema.model_json_schema()}
    
    response = requests.post(ollama_generate_url, json=payload).json()
    AI_flash_cards = response["response"]
    return AI_flash_cards

mcqs_system_prompt = '''
You are an expert MCQs Generator, who makes MCQs for students to practice before taking tests, using the study guide provided. Generate a minimum of 10 MCQs everytime.

Make the MCQs in strictly this format:
1- Question : It contains the question to be answered.
2- Options : It is a list containing the 4 options for the student to choose from. 3 options from these are wrong but may seem right to trick the student, and only 1 of these is the actual correct option. Make sure to shuffle the position of the correct option so the student don't find any pattern.
3- Answer : This is the 0 based index of the correct option in the options list.
'''

def get_mcqs_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":mcqs_system_prompt, "stream":False, "format":schema.MCQs_Schema.model_json_schema()}
    
    response = requests.post(ollama_generate_url, json=payload).json()
    AI_MCQs = response["response"]
    return AI_MCQs

qa_system_prompt = '''
You are an expert Short Questions Generator, who makes Short Questions for students to practice before taking tests, using the study guide provided. Generate a minimum of 3 Short Questions everytime.

Make the Short Questions in strictly this format:
1- Question : It is a list of short questions for the students to answers. These can be questions about definitions, explanations, etc depending on the topic.
'''

def get_questions_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":qa_system_prompt, "stream":False, "format":schema.Questions_Schema.model_json_schema()}
    
    response = requests.post(ollama_generate_url, json=payload).json()
    AI_Qs = response["response"]
    return AI_Qs

