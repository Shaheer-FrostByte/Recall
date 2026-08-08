import requests
from wiki import get_notes
import json
import schema, routes, prompts

def get_notes_from_AI(topic: str):
    wiki_notes = get_notes(topic)

    prompt = wiki_notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":prompts.notes_system_prompt, "stream":False}

    response = requests.post(routes.ollama_generate_url, json=payload).json()
    AI_notes = response["response"]
    return AI_notes

def chat_about_notes(message_list: list[dict[str, str]], notes: str):
    message_list_updt = [
        {"role":"system", "content":prompts.chat_system_prompt}, 
        {"role":"user", "content":notes} 
    ]

    message_list_updt.extend(message_list[-6:])

    payload = {"model":"llama3.2:3b-instruct-q4_0", "messages":message_list_updt, "stream":False}

    response = requests.post(routes.ollama_chat_url, json=payload).json()
    LLM_response = response["message"]
    return LLM_response


def get_flash_cards_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":prompts.flash_cards_system_prompt, "stream":False, "format":schema.Flash_Cards_Schema.model_json_schema()}
    
    response = requests.post(routes.ollama_generate_url, json=payload).json()
    AI_flash_cards = response["response"]
    return AI_flash_cards


def get_mcqs_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":prompts.mcqs_system_prompt, "stream":False, "format":schema.MCQs_Schema.model_json_schema()}
    
    response = requests.post(routes.ollama_generate_url, json=payload).json()
    AI_MCQs = response["response"]
    return AI_MCQs


def get_questions_from_AI(notes: str):
    prompt = notes
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":prompts.qs_system_prompt, "stream":False, "format":schema.Questions_Schema.model_json_schema()}
    
    response = requests.post(routes.ollama_generate_url, json=payload).json()
    AI_Qs = response["response"]
    return AI_Qs


def grade_qs(study_guide: str, qa_list: list[schema.qs_and_as]):
    prompt = study_guide + "\n\n\n" + json.dumps([qa.model_dump() for qa in qa_list], indent=2)
    payload = {"model":"llama3.2:3b-instruct-q4_0", "prompt":prompt, "system":prompts.qas_grading_propmt, "stream":False, "format":schema.Questions_Grade_Schema.model_json_schema()}
        
    response = requests.post(routes.ollama_generate_url, json=payload).json()
    AI_Grades = response["response"]
    return AI_Grades
    