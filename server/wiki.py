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



def for_test(topic: str):
    page = wiki.page(f"{topic}")

    summary = page.summary
    article = page.text

    notes = f'''
Topic : {topic}

Summary :
{summary}

Article : 
{article}
'''
    
    return notes

# try:
#     x = for_test("Solar System")
#     print(x)
# except Exception as e:
#     print(f"Error : {e}")