import wikipediaapi

wiki = wikipediaapi.Wikipedia(user_agent="wikipedia (Recall@gmail.com)", language="en")

def get_notes(topic: str):
    page = wiki.page(topic)

    summary = page.summary

    notes = f'''
Topic : {topic}

Summary :
{summary}
'''
    
    return notes

