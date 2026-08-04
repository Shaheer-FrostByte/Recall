import sqlite3
import json
import schema

def connect_db():
    connection = sqlite3.connect("./../notes.db")
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def db_init():
    connection = connect_db()
    db_cursor = connection.cursor()

    db_cursor.execute('''CREATE TABLE IF NOT EXISTS study_kits(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT,
    study_guide TEXT,
    flash_cards TEXT,
    mcqs TEXT,
    qs TEXT,
    message_list TEXT
    )''')

    db_cursor.execute('''CREATE TABLE IF NOT EXISTS topics(
    id INTEGER PRIMARY KEY,
    topic TEXT,
    FOREIGN KEY (id) REFERENCES study_kits(id)
    )''')

    connection.commit()
    connection.close()


def create_study_kit(topic: str, study_guide: str = ""):
    connection = connect_db()
    db_cursor = connection.cursor()

    db_cursor.execute(
        '''INSERT INTO study_kits (topic, study_guide, flash_cards, mcqs, qs, message_list)
        VALUES (?, ?, ?, ?, ?, ?)''',
        (topic, study_guide, "", "", "", json.dumps([]))
    )
    new_id = db_cursor.lastrowid

    db_cursor.execute(
        "INSERT INTO topics (id, topic) VALUES (?, ?)", (new_id, topic)
    )

    connection.commit()
    connection.close()
    return new_id


def load_topics():
    connection = connect_db()
    db_cursor = connection.cursor()
    db_cursor.execute("SELECT id, topic FROM topics")
    rows = db_cursor.fetchall()
    connection.close()
    return rows


def load_study_kit(kit_id: int):
    connection = connect_db()
    db_cursor = connection.cursor()
    db_cursor.execute(
        '''SELECT id, topic, study_guide, flash_cards, mcqs, qs, message_list FROM study_kits 
        WHERE id = ?''',
        (kit_id,)
    )
    row = db_cursor.fetchone()
    connection.close()

    if row is None:
        return None

    return {
        "id": row[0],
        "topic": row[1],
        "study_guide": row[2],
        "flash_cards": row[3],
        "mcqs": row[4],
        "qs": row[5],
        "message_list": json.loads(row[6]) if row[6] else [],
    }


def update_study_kit(sk: schema.study_kits):
    connection = connect_db()
    db_cursor = connection.cursor()
    db_cursor.execute(
        '''UPDATE study_kits
        SET study_guide = ?, flash_cards = ?, mcqs = ?, qs = ?, message_list = ?
        WHERE id = ?''',
        (sk.study_guide, sk.flash_cards, sk.mcqs, sk.qs, json.dumps(sk.message_list), sk.kit_id)
    )
    connection.commit()
    connection.close()


def delete_study_kit(kit_id: int):
    connection = connect_db()
    db_cursor = connection.cursor()
    db_cursor.execute("DELETE FROM topics WHERE id = ?", (kit_id,))
    db_cursor.execute("DELETE FROM study_kits WHERE id = ?", (kit_id,))
    connection.commit()
    connection.close()


db_init()