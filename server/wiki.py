import wikipediaapi

wiki = wikipediaapi.Wikipedia(user_agent="wikipedia (hello@gmail.com)", language="en")

def get_notes(topic: str):
    page = wiki.page(f"{topic}")

    summary = page.summary

    notes = f'''
Topic : {topic}

Summary :
{summary}
'''
    
    return notes

