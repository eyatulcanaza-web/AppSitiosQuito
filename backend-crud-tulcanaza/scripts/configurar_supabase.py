"""Script de comprobación de la conexión con Supabase (PostgreSQL)."""
import os
import sys
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def main():
    url = os.getenv("DATABASE_URL", "")
    if not url or "PROJECT_REF" in url or "[YOUR" in url:
        print(
            "ERROR: DATABASE_URL no está configurada en .env.\n"
            "1. Copia .env.example a .env\n"
            "2. En Supabase (SitiosQuito): Project Settings -> Database -> "
            "Connection string -> Session pooler (puerto 5432)\n"
            "3. Pega esa cadena en DATABASE_URL dentro de .env"
        )
        sys.exit(1)

    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    import django

    django.setup()
    from django.db import connections

    try:
        with connections["default"].cursor() as cursor:
            cursor.execute("SELECT current_database(), version();")
            db_name, version = cursor.fetchone()
            print(f"Conexión exitosa a Supabase: base={db_name}")
            print(f"PostgreSQL: {version.split(',')[0]}")
    except Exception as error:
        print(f"ERROR al conectar con Supabase: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
