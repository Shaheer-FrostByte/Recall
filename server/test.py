import traceback
import services

try:
    topic_input = input("Enter a topic : ")
    print("\nStarting Notes.")
    notes = services.get_notes_from_AI(topic=topic_input)
    with open("./../notes.md", "w", encoding="utf-8") as file:
        file.write(notes)
    print("Notes Created.")
except Exception as e:
    print(f"ERROR in Notes: {type(e).__name__}: {e}")
    traceback.print_exc()

try:
    with open("./../notes.md", "r") as notes:
        study_notes = notes.read()
    mess = []
    f = open("logs.txt", "+a")
    while(True):
        user_question = input("Ask a question : ")
        mess.extend([{"role":"user", "content":user_question}])
        print("\nGetting an answer...")
        res_list = services.chat_about_notes(message_list=mess, notes=study_notes)
        print(res_list)
        mess.append(res_list)
        f.write(f"{mess}\n\n")
except Exception as e:
    print(f"ERROR in Notes: {type(e).__name__}: {e}")
    traceback.print_exc()

try:
    with open("./../notes.md", "r") as notes:
        study_notes = notes.read()
    print("\nStarting Flash Cards.")
    flash_cards = services.get_flash_cards_from_AI(study_notes)
    with open("./../flash_cards.txt", "w", encoding="utf-8") as file:
        file.write(flash_cards)
    print("Flash Cards Created.")
except Exception as e:
    print(f"ERROR in Flash Cards: {type(e).__name__}: {e}")
    traceback.print_exc()

try:
    with open("./../notes.md", "r") as notes:
        study_notes = notes.read()
    print("\nStarting MCQs.")
    mcqs = services.get_mcqs_from_AI(study_notes)
    with open("./../mcqs.txt", "w", encoding="utf-8") as file:
        file.write(mcqs)
    print("MCQs Created.")
except Exception as e:
    print(f"ERROR in MCQs: {type(e).__name__}: {e}")
    traceback.print_exc()

try:
    with open("./../notes.md", "r") as notes:
        study_notes = notes.read()
    print("\nStarting Qs.")
    qs = services.get_questions_from_AI(study_notes)
    with open("./../questions.txt", "w", encoding="utf-8") as file:
        file.write(qs)
    print("Questions Created.")
except Exception as e:
    print(f"ERROR in Qs: {type(e).__name__}: {e}")
    traceback.print_exc()