# Lokraj Electrical: Inventory & Billing System

A full-stack web app for **LOKRAJ ELECTRICAL AND CONTRACTORS** to track materials, record how much material each site uses, and prepare MO bills.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker_Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

## What it does

| Module | What you can do |
|---|---|
| Login | Sign in with a registered mobile number and a one-time password (MSG91 OTP widget) |
| Dashboard | See an overview of the business data |
| Materials | Add, edit and delete materials with unit and unit rate |
| Sites | Manage the work sites |
| Material Usage | Record which material was used at which site, and how much |
| MO Bills | Create and manage MO bills |
| MO Bill Items | Add line items to each MO bill |
| Users | Manage who can sign in, and their role |

## Architecture

```
React + Vite (port 5173)  ──REST/JSON──▶  FastAPI (port 8000)  ──SQLAlchemy──▶  PostgreSQL 16 (Docker, port 5432)
                                                  │
                                                  └──▶ MSG91 (OTP verification)
```

- **Backend:** FastAPI with SQLAlchemy Core and raw SQL, about 35 REST endpoints (`inventory-api/main.py`)
- **Frontend:** React 18, React Router, Axios, a service layer per module (`inventory-frontend/src/services`)
- **Database:** PostgreSQL 16 in Docker Compose with a named volume, 6 tables with foreign keys (`inventory-api/schema.sql`)

## Run it locally

You need Docker, Python 3.10+ and Node.js 18+.

**1. Start the database**

```bash
cp .env.example .env        # then set your own POSTGRES_PASSWORD
docker compose up -d
```

**2. Create the tables** (first time only)

```bash
psql -h localhost -U preshita -d inventory_db -f inventory-api/schema.sql
```

Then add the first user. Login only works for a registered mobile number, so a new database needs one. Replace the name and number with yours:

```bash
psql -h localhost -U preshita -d inventory_db -c "INSERT INTO users (name, role, phone) VALUES ('Your Name', 'admin', '9999999999');"
```

**3. Start the API**

```bash
cd inventory-api
python -m venv venv
source venv/bin/activate     # on Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env         # add your DATABASE_URL and MSG91 keys
uvicorn main:app --reload
```

Open http://localhost:8000/docs to try every endpoint in the browser.

**4. Start the frontend**

```bash
cd inventory-frontend
npm install
cp .env.example .env         # set VITE_MSG91_WIDGET_ID and VITE_MSG91_TOKEN_AUTH
npm run dev
```

Open http://localhost:5173.

## Project structure

```
lokraj-electrical/
├── compose.yaml              # PostgreSQL 16 container + data volume
├── inventory-api/
│   ├── main.py               # FastAPI routes (materials, sites, usage, bills, users, auth)
│   ├── database.py           # SQLAlchemy engine, reads DATABASE_URL
│   ├── schema.sql            # Creates the 6 tables
│   └── requirements.txt
└── inventory-frontend/
    └── src/
        ├── pages/            # Dashboard, Materials, Sites, MaterialUsage, MoBills, MoBillItems, Users
        ├── components/       # layout, forms, UI pieces
        └── services/         # one API client per module
```

## Roadmap

- [ ] Dockerfiles for the API and the frontend, so `docker compose up` starts the whole app
- [ ] GitHub Actions: lint, build and test on every push
- [ ] Seed data for a quick demo
- [ ] Automated tests for the API

## Author

Built by [Preshita Jadhav](https://github.com/preshitajadhav292-glitch) for a real client.
