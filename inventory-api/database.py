from sqlalchemy import create_engine

DATABASE_URL = "postgresql://preshita:yourpassword@localhost:5432/inventory_db"

engine = create_engine(DATABASE_URL)
