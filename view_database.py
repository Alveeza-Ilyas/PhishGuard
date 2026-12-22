
import sqlite3
from tabulate import tabulate

db_path = "backend/phishguard.db"

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

tables = [
    "users",
    "model_versions",
    "scans",
    "scan_signals",
    "feedback"
]

for table in tables:
    print("\n" + "=" * 70)
    print(f"TABLE: {table.upper()}")
    print("=" * 70)

    cursor.execute(f"SELECT * FROM {table}")
    rows = cursor.fetchall()

    columns = [
        column[1]
        for column in cursor.execute(
            f"PRAGMA table_info({table})"
        )
    ]

    if rows:
        print(tabulate(rows, headers=columns, tablefmt="grid"))
    else:
        print("No records found.")

conn.close()
