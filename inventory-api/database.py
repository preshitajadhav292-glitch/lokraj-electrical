import os

from dotenv import load_dotenv
from sqlalchemy import create_engine

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://preshita:change-me@localhost:5432/inventory_db",
)

engine = create_engine(DATABASE_URL)
