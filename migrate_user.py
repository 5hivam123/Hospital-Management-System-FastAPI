
import sqlite3

connection = sqlite3.connect("hospital.db")
cursor = connection.cursor()

columns = [
    row[1]
    for row in cursor.execute("PRAGMA table_info(users)").fetchall()
]

if "doctor_id" not in columns:
    cursor.execute("""
        ALTER TABLE users
        ADD COLUMN doctor_id INTEGER REFERENCES doctors(id)
    """)

    print("doctor_id column added successfully!")
else:
    print("doctor_id column already exists.")

cursor.execute("""
    CREATE UNIQUE INDEX IF NOT EXISTS
    ix_users_doctor_id
    ON users(doctor_id)
""")

connection.commit()
connection.close()

print("Database migration completed!")
