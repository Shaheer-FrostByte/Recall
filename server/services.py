import requests
from wiki import get_notes

ollama_url = "http://localhost:11434/api/generate"

notes_prompt = '''
You are a Study Guide/Notes Generator who makes study-guides for students to study from, in markdown format, using the provided information.

Make the notes in strictly this format:
1- Introduction : Give the definition, brief explanation of the topic and what you're going to cover in the study-notes.
2- Detailed Study-Notes : Make a detailed study guide for the topic using different headings and paragraphs for each of the subtopics (if applicable). Use bullet points, lists and short examples where possible to improve understanding for students.
3- A Summary of the Study-Notes : A summary of the whole study-notes. The summary includes all the important points discussed in the study-notes and a reminder of everything discussed in the detailed study notes. It should be enough for the students to revise the topic from.
4- Cheat Sheet : A cheat sheet made from the detailed study notes (in the form of a table or bullet points, whichever is better). It should contain all the concepts, definitions, etc important to understand for the topic.
'''

def get_notes_from_AI(topic:str):
    wiki_notes = get_notes(topic=topic)

    prompt = f"{notes_prompt}\n\n{wiki_notes}"
    payload = {"model":"llama3.2:3b", "prompt":prompt, "stream":False}

    response = requests.post(ollama_url, json=payload).json()
    AI_notes = response["response"]
    return AI_notes

try:
    topic_input = input("Enter a topic : ")
    notes = get_notes_from_AI(topic_input)
    # print("AI Generated Notes : ", notes)
    with open("./../notes.md", "w") as file:
        file.write(notes)
except Exception as e:
    print(e)