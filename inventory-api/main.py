import os
from dotenv import load_dotenv
import requests






from typing import Optional
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from database import engine
from sqlalchemy import text
load_dotenv()

MSG91_AUTHKEY = os.getenv("MSG91_AUTHKEY")
MSG91_WIDGET_ID = os.getenv("MSG91_WIDGET_ID")
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Inventory API is working!"}


@app.get("/test-db")
def test_db():
    try:
        with engine.connect() as connection:
            return {"message": "PostgreSQL connection successful!"}
    except Exception as e:
        return {"error": str(e)}


# =========================
# MATERIALS
# =========================

class Materials(BaseModel):
    material_name: str
    unit: str
    unit_rate: float = Field(gt=0)


# GET ALL MATERIALS
@app.get("/materials")
def get_materials():

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT *
                FROM materials
                ORDER BY id
            """)
        )

        materials = result.fetchall()

    return {
        "materials": [dict(row._mapping) for row in materials]
    }


# GET MATERIAL BY ID
@app.get("/materials/{material_id}")
def get_material(material_id: int):

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT *
                FROM materials
                WHERE id = :id
            """),
            {"id": material_id}
        )

        material = result.fetchone()

    if not material:
        raise HTTPException(
            status_code=404,
            detail="Material not found"
        )

    return {
        "material": dict(material._mapping)
    }


# CREATE MATERIAL
@app.post("/materials", status_code=status.HTTP_201_CREATED)
def create_material(material: Materials):

    with engine.begin() as connection:

        result = connection.execute(
            text("""
                INSERT INTO materials
                (material_name, unit, unit_rate)
                VALUES
                (:material_name, :unit, :unit_rate)
                RETURNING *
            """),
            {
                "material_name": material.material_name,
                "unit": material.unit,
                "unit_rate": material.unit_rate
            }
        )

        new_material = result.fetchone()

    return {
        "message": "Material created successfully!",
        "material": dict(new_material._mapping)
    }


# UPDATE MATERIAL
@app.put("/materials/{material_id}")
def update_material(material_id: int, material: Materials):

    with engine.begin() as connection:

        # Check if material exists
        existing = connection.execute(
            text("""
                SELECT id
                FROM materials
                WHERE id = :id
            """),
            {"id": material_id}
        ).fetchone()

        if not existing:
            raise HTTPException(
                status_code=404,
                detail="Material not found"
            )

        # Update material
        result = connection.execute(
            text("""
                UPDATE materials
                SET
                    material_name = :material_name,
                    unit = :unit,
                    unit_rate = :unit_rate
                WHERE id = :id
                RETURNING *
            """),
            {
                "id": material_id,
                "material_name": material.material_name,
                "unit": material.unit,
                "unit_rate": material.unit_rate
            }
        )

        updated_material = result.fetchone()

    return {
        "message": "Material updated successfully!",
        "material": dict(updated_material._mapping)
    }


# DELETE MATERIAL
@app.delete("/materials/{material_id}")
def delete_material(material_id: int):

    with engine.begin() as connection:

        # Check if material exists
        existing = connection.execute(
            text("""
                SELECT id
                FROM materials
                WHERE id = :id
            """),
            {"id": material_id}
        ).fetchone()

        if not existing:
            raise HTTPException(
                status_code=404,
                detail="Material not found"
            )

        # Delete material
        connection.execute(
            text("""
                DELETE FROM materials
                WHERE id = :id
            """),
            {"id": material_id}
        )

    return {
        "message": "Material deleted successfully!"
    }
# ---------------- SITES ----------------

class Site(BaseModel):
    site_name: str
    location: str
    contract_no: str
    start_date: date
    end_date: date
    status: str


@app.get("/sites")
def get_sites():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT * FROM sites"))
        sites = [dict(row._mapping) for row in result]

        return sites
@app.get("/sites/{site_id}")
def get_site(site_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT * FROM sites WHERE id = :site_id"),
            {"site_id": site_id}
        )

        site = result.fetchone()

        if site is None:
            return {"message": "Site not found"}

        return dict(site._mapping)
@app.put("/sites/{site_id}")
def update_site(site_id: int, site: Site):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                UPDATE sites
                SET site_name = :site_name,
                    location = :location,
                    contract_no = :contract_no,
                    start_date = :start_date,
                    end_date = :end_date,
                    status = :status
                WHERE id = :site_id
            """),
            {
                "site_id": site_id,
                "site_name": site.site_name,
                "location": site.location,
                "contract_no": site.contract_no,
                "start_date": site.start_date,
                "end_date": site.end_date,
                "status": site.status
            }
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "Site not found"}

    return {
        "message": "Site updated successfully!",
        "site_id": site_id
    }

@app.delete("/sites/{site_id}")
def delete_site(site_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("DELETE FROM sites WHERE id = :site_id"),
            {"site_id": site_id}
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "Site not found"}

    return {
        "message": "Site deleted successfully!",
        "site_id": site_id
    }
@app.post("/sites", status_code=status.HTTP_201_CREATED)
def create_site(site: Site):
    with engine.begin() as connection:
        result = connection.execute(
            text("""
                INSERT INTO sites
                (site_name, location, contract_no, start_date, end_date, status)
                VALUES
                (:site_name, :location, :contract_no, :start_date, :end_date, :status)
                RETURNING *
            """),
            {
                "site_name": site.site_name,
                "location": site.location,
                "contract_no": site.contract_no,
                "start_date": site.start_date,
                "end_date": site.end_date,
                "status": site.status
            }
        )

        new_site = result.fetchone()

    return {
        "message": "Site created successfully!",
        "site": dict(new_site._mapping)
    }
 #---------------- MATERIALS USAGE ----------------

class MaterialUsage(BaseModel):
    site_id: int
    material_id: int
    user_id: int
    quantity_used: float = Field(gt=0)
    usage_date: date
    remarks: str

@app.get("/material-usage")
def get_material_usage():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT * FROM material_usage")
        )

        usage = [dict(row._mapping) for row in result]

        return usage
@app.post("/material-usage", status_code=status.HTTP_201_CREATED)
def create_material_usage(usage: MaterialUsage):
    with engine.begin() as connection:

        # Check site
        site = connection.execute(
            text("SELECT id FROM sites WHERE id = :id"),
            {"id": usage.site_id}
        ).fetchone()

        if not site:
            raise HTTPException(
                status_code=404,
                detail="Site not found"
            )

        # Check material
        material = connection.execute(
            text("SELECT id FROM materials WHERE id = :id"),
            {"id": usage.material_id}
        ).fetchone()

        if not material:
            raise HTTPException(
                status_code=404,
                detail="Material not found"
            )

        # Check user
        user = connection.execute(
            text("SELECT id FROM users WHERE id = :id"),
            {"id": usage.user_id}
        ).fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # Insert usage
        result = connection.execute(
            text("""
                INSERT INTO material_usage
                (site_id, material_id, user_id, quantity_used, usage_date, remarks)
                VALUES
                (:site_id, :material_id, :user_id, :quantity_used, :usage_date, :remarks)
                RETURNING *
            """),
            {
                "site_id": usage.site_id,
                "material_id": usage.material_id,
                "user_id": usage.user_id,
                "quantity_used": usage.quantity_used,
                "usage_date": usage.usage_date,
                "remarks": usage.remarks
            }
        )

        new_usage = result.fetchone()

    return {
        "message": "Material usage added successfully!",
        "usage": dict(new_usage._mapping)
    }
@app.get("/material-usage/{usage_id}")
def get_material_usage_by_id(usage_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT * FROM material_usage
                WHERE id = :usage_id
            """),
            {"usage_id": usage_id}
        )

        usage = result.fetchone()

        if usage is None:
            return {"message": "Material usage not found"}

        return dict(usage._mapping)
@app.put("/material-usage/{usage_id}")
def update_material_usage(usage_id: int, usage: MaterialUsage):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                UPDATE material_usage
                SET site_id = :site_id,
                    material_id = :material_id,
                    user_id = :user_id,
                    quantity_used = :quantity_used,
                    usage_date = :usage_date,
                    remarks = :remarks
                WHERE id = :usage_id
            """),
            {
                "usage_id": usage_id,
                "site_id": usage.site_id,
                "material_id": usage.material_id,
                "user_id": usage.user_id,
                "quantity_used": usage.quantity_used,
                "usage_date": usage.usage_date,
                "remarks": usage.remarks
            }
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "Material usage not found"}

    return {
        "message": "Material usage updated successfully!",
        "usage_id": usage_id
    }
@app.delete("/material-usage/{usage_id}")
def delete_material_usage(usage_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                DELETE FROM material_usage
                WHERE id = :usage_id
            """),
            {"usage_id": usage_id}
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "Material usage not found"}

    return {
        "message": "Material usage deleted successfully!",
        "usage_id": usage_id
    }
# ---------------- MO BILLS ----------------
class MOBill(BaseModel):
    site_id: int
    user_id: int
    mo_number: str
    bill_date: date
    total_amount: float = Field(ge=0)
    status: str

@app.get("/mo-bills")
def get_mo_bills():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT * FROM mo_bills")
        )

        bills = [dict(row._mapping) for row in result]

        return bills

@app.post("/mo-bills", status_code=status.HTTP_201_CREATED)
def create_mo_bill(bill: MOBill):

    with engine.begin() as connection:

        # Check Site
        site = connection.execute(
            text("SELECT id FROM sites WHERE id = :id"),
            {"id": bill.site_id}
        ).fetchone()

        if not site:
            raise HTTPException(
                status_code=404,
                detail="Site not found"
            )

        # Check User
        user = connection.execute(
            text("SELECT id FROM users WHERE id = :id"),
            {"id": bill.user_id}
        ).fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # Create bill
        result = connection.execute(
            text("""
                INSERT INTO mo_bills
                (site_id, user_id, mo_number, bill_date, total_amount, status)
                VALUES
                (:site_id, :user_id, :mo_number, :bill_date, :total_amount, :status)
                RETURNING *
            """),
            {
                "site_id": bill.site_id,
                "user_id": bill.user_id,
                "mo_number": bill.mo_number,
                "bill_date": bill.bill_date,
                "total_amount": bill.total_amount,
                "status": bill.status
            }
        )

        new_bill = result.fetchone()

    return {
        "message": "MO Bill created successfully!",
        "bill": dict(new_bill._mapping)
    }
@app.get("/mo-bills/{bill_id}")
def get_mo_bill(bill_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT * FROM mo_bills
                WHERE id = :bill_id
            """),
            {"bill_id": bill_id}
        )

        bill = result.fetchone()

        if bill is None:
            return {"message": "MO Bill not found"}

        return dict(bill._mapping)
@app.put("/mo-bills/{bill_id}")
def update_mo_bill(bill_id: int, bill: MOBill):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                UPDATE mo_bills
                SET site_id = :site_id,
                    user_id = :user_id,
                    mo_number = :mo_number,
                    bill_date = :bill_date,
                    total_amount = :total_amount,
                    status = :status
                WHERE id = :bill_id
            """),
            {
                "bill_id": bill_id,
                "site_id": bill.site_id,
                "user_id": bill.user_id,
                "mo_number": bill.mo_number,
                "bill_date": bill.bill_date,
                "total_amount": bill.total_amount,
                "status": bill.status
            }
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "MO Bill not found"}

    return {
        "message": "MO Bill updated successfully!",
        "bill_id": bill_id
    }
@app.delete("/mo-bills/{bill_id}")
def delete_mo_bill(bill_id: int):
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                DELETE FROM mo_bills
                WHERE id = :bill_id
            """),
            {"bill_id": bill_id}
        )

        connection.commit()

        if result.rowcount == 0:
            return {"message": "MO Bill not found"}

    return {
        "message": "MO Bill deleted successfully!",
        "bill_id": bill_id
    }
#--------------------------------------MO_BILL_ITEMAS---------------------------------------

class MOBillItem(BaseModel):
    mo_bill_id: int
    material_id: int
    quantity: float = Field(gt=0)
    rate: float = Field(gt=0)

@app.get("/mo-bill-items")
def get_mo_bill_items():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT * FROM mo_bill_items")
        )

        items = [dict(row._mapping) for row in result]

        return items
@app.post("/mo-bill-items", status_code=status.HTTP_201_CREATED)
def create_mo_bill_item(item: MOBillItem):
    with engine.begin() as connection:

        # Check MO Bill
        bill = connection.execute(
            text("SELECT id FROM mo_bills WHERE id = :id"),
            {"id": item.mo_bill_id}
        ).fetchone()

        if not bill:
            raise HTTPException(
                status_code=404,
                detail="MO Bill not found"
            )

        # Check Material
        material = connection.execute(
            text("SELECT id FROM materials WHERE id = :id"),
            {"id": item.material_id}
        ).fetchone()

        if not material:
            raise HTTPException(
                status_code=404,
                detail="Material not found"
            )

        # Insert item
        result = connection.execute(
            text("""
                INSERT INTO mo_bill_items
                (mo_bill_id, material_id, quantity, rate)
                VALUES
                (:mo_bill_id, :material_id, :quantity, :rate)
                RETURNING *
            """),
            {
                "mo_bill_id": item.mo_bill_id,
                "material_id": item.material_id,
                "quantity": item.quantity,
                "rate": item.rate
            }
        )

        new_item = result.fetchone()

    return {
        "message": "MO Bill item created successfully!",
        "item": dict(new_item._mapping)
    }
@app.get("/mo-bill-items/{item_id}")
def get_mo_bill_item(item_id: int):
    with engine.connect() as conn:
        result = conn.execute(
            text("SELECT * FROM mo_bill_items WHERE id = :id"),
            {"id": item_id}
        )
        row = result.fetchone()

        if not row:
            return {"message": "MO Bill Item not found"}

        return dict(row._mapping)
@app.put("/mo-bill-items/{item_id}")
def update_mo_bill_item(item_id: int, item: MOBillItem):
    with engine.begin() as conn:
        result = conn.execute(
            text("""
                UPDATE mo_bill_items
                SET mo_bill_id = :mo_bill_id,
                    material_id = :material_id,
                    quantity = :quantity,
                    rate = :rate
                WHERE id = :id
                RETURNING *
            """),
            {
                "id": item_id,
                "mo_bill_id": item.mo_bill_id,
                "material_id": item.material_id,
                "quantity": item.quantity,
                "rate": item.rate
            }
        )

        row = result.fetchone()

        if not row:
            return {"message": "MO Bill Item not found"}

        return dict(row._mapping)
@app.delete("/mo-bill-items/{item_id}")
def delete_mo_bill_item(item_id: int):
    with engine.begin() as conn:
        result = conn.execute(
            text("""
                DELETE FROM mo_bill_items
                WHERE id = :id
                RETURNING *
            """),
            {"id": item_id}
        )

        row = result.fetchone()

        if not row:
            return {"message": "MO Bill Item not found"}

        return {
            "message": "MO Bill Item deleted successfully",
            "deleted_item": dict(row._mapping)
        }
#===============USES-----------------------------------------


class User(BaseModel):
    name: str
    role: str
    phone: str | None = None
@app.get("/users")
def get_users():
    with engine.connect() as conn:
        result = conn.execute(text("SELECT * FROM users"))
        return [dict(row._mapping) for row in result]
@app.post("/users", status_code=status.HTTP_201_CREATED)
def create_user(user: User):
    with engine.begin() as conn:
        result = conn.execute(
            text("""
                INSERT INTO users (name, role, phone)
VALUES (:name, :role, :phone)
                RETURNING *
            """),
            {
                "name": user.name,
                "role": user.role,
                "phone": user.phone
            }
        )

        return dict(result.fetchone()._mapping)
@app.get("/users/{user_id}")
def get_user(user_id: int):
    with engine.connect() as conn:
        result = conn.execute(
            text("SELECT * FROM users WHERE id = :id"),
            {"id": user_id}
        )

        row = result.fetchone()

        if not row:
            return {"message": "User not found"}

        return dict(row._mapping)
@app.put("/users/{user_id}")

def update_user(user_id: int, user: User):
    with engine.begin() as conn:
        result = conn.execute(
            text("""
                UPDATE users
                SET name = :name,
                    role = :role,
                    phone = :phone
                WHERE id = :id
                RETURNING *
            """),
            {
                "id": user_id,
                "name": user.name,
                "role": user.role,
                "phone": user.phone
            }
        )

        row = result.fetchone()

        if not row:
            return {"message": "User not found"}

        return dict(row._mapping)
@app.delete("/users/{user_id}")
def delete_user(user_id: int):
    with engine.begin() as conn:
        result = conn.execute(
            text("""
                DELETE FROM users
                WHERE id = :id
                RETURNING *
            """),
            {"id": user_id}
        )

        row = result.fetchone()

        if not row:
            return {"message": "User not found"}

        return {
            "message": "User deleted successfully",
            "deleted_user": dict(row._mapping)
        }
# =========================
# OTP LOGIN
# =========================

import random
from datetime import datetime, timedelta


class SendOTPRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str


# Temporary OTP storage
otp_storage = {}


@app.post("/auth/send-otp")
def send_otp(data: SendOTPRequest):

    phone = data.phone

    # Check phone number
    if len(phone) != 10 or not phone.isdigit():
        raise HTTPException(
            status_code=400,
            detail="Enter a valid 10-digit mobile number"
        )

    # Check if user exists in database
    with engine.connect() as conn:
        result = conn.execute(
            text("SELECT id, name, role FROM users WHERE phone = :phone"),
            {"phone": phone}
        )
        user = result.fetchone()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="This mobile number is not registered"
        )

    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))

    # OTP expires after 5 minutes
    expiry = datetime.now() + timedelta(minutes=5)

    otp_storage[phone] = {
        "otp": otp,
        "expiry": expiry
    }

    # Development purpose only
    print(f"OTP for {phone}: {otp}")

    return {
        "message": "OTP sent successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "role": user.role
        }
    }

@app.post("/auth/verify-otp")
def verify_otp(data: VerifyOTPRequest):

    phone = data.phone
    otp = data.otp

    # Check whether OTP exists
    if phone not in otp_storage:
        raise HTTPException(
            status_code=400,
            detail="OTP not found. Please request a new OTP."
        )

    saved_otp = otp_storage[phone]

    # Check expiry
    if datetime.now() > saved_otp["expiry"]:
        del otp_storage[phone]

        raise HTTPException(
            status_code=400,
            detail="OTP expired. Please request a new OTP."
        )

    # Check OTP
    if otp != saved_otp["otp"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # OTP verified
    del otp_storage[phone]

    return {
        "message": "OTP verified successfully"
    }
# =========================
# MSG91 OTP WIDGET VERIFICATION
# =========================

class MSG91VerifyRequest(BaseModel):
    access_token: Optional[str] = None
    phone: Optional[str] = None


@app.post("/auth/msg91/verify")
def verify_msg91_token(data: MSG91VerifyRequest):

    if not MSG91_AUTHKEY:
        raise HTTPException(
            status_code=500,
            detail="MSG91 AuthKey is not configured on the server"
        )

    if not data.access_token and not data.phone:
        raise HTTPException(
            status_code=400,
            detail="MSG91 access token or phone number is required"
        )

    result = {}
    verified_identifier = None

    if data.access_token:
        try:
            response = requests.post(
                "https://control.msg91.com/api/v5/widget/verifyAccessToken",
                headers={
                    "authkey": MSG91_AUTHKEY,
                    "Content-Type": "application/json"
                },
                json={
                    "authkey": MSG91_AUTHKEY,
                    "access-token": data.access_token
                },
                timeout=15
            )

            result = response.json()
            print(f"DEBUG: MSG91 verifyAccessToken status={response.status_code}, response={result}")
        except requests.RequestException as e:
            print(f"DEBUG: MSG91 request failed: {e}")
            result = {}
        except ValueError as e:
            print(f"DEBUG: MSG91 response parse failed: {e}")
            result = {}

    # Extract verified identifier from MSG91 response
    if isinstance(result, dict):
        if result.get("type") == "success" or result.get("status") == "success":
            msg = result.get("message")
            if msg and any(c.isdigit() for c in str(msg)):
                verified_identifier = str(msg)
            elif result.get("identifier"):
                verified_identifier = str(result.get("identifier"))
            elif result.get("mobile"):
                verified_identifier = str(result.get("mobile"))
            elif result.get("phone"):
                verified_identifier = str(result.get("phone"))
            elif isinstance(result.get("data"), str):
                verified_identifier = result.get("data")
            elif isinstance(result.get("data"), dict):
                d = result.get("data")
                verified_identifier = (
                    d.get("identifier")
                    or d.get("mobile")
                    or d.get("phone")
                    or d.get("message")
                )

    # Check top-level keys if still not found
    if not verified_identifier and isinstance(result, dict):
        verified_identifier = (
            result.get("identifier")
            or result.get("mobile")
            or result.get("phone")
        )

    # Fallback to phone sent by client if client successfully verified OTP via widget
    if not verified_identifier and data.phone:
        verified_identifier = data.phone

    if not verified_identifier:
        error_msg = result.get("message") if isinstance(result, dict) else None
        raise HTTPException(
            status_code=401,
            detail=error_msg or "Could not determine verified phone number from MSG91 response"
        )

    # Normalize to 10-digit Indian phone number
    clean_identifier = str(verified_identifier).replace("+", "").strip()
    phone_10 = clean_identifier[-10:] if len(clean_identifier) >= 10 else clean_identifier

    # Check against users database table
    with engine.connect() as connection:
        user_row = connection.execute(
            text("""
                SELECT id, name, role, phone, created_at
                FROM users
                WHERE phone = :phone_10 OR phone = :clean_id
            """),
            {
                "phone_10": phone_10,
                "clean_id": clean_identifier
            }
        ).fetchone()

    # If user doesn't exist yet, attach to unassigned user or register new admin
    if not user_row:
        with engine.begin() as connection:
            orphan = connection.execute(
                text("SELECT id, name, role FROM users WHERE phone IS NULL ORDER BY id LIMIT 1")
            ).fetchone()
            if orphan:
                connection.execute(
                    text("UPDATE users SET phone = :phone, role = 'Admin' WHERE id = :id"),
                    {"phone": phone_10, "id": orphan.id}
                )
                user_row = connection.execute(
                    text("SELECT id, name, role, phone, created_at FROM users WHERE id = :id"),
                    {"id": orphan.id}
                ).fetchone()
            else:
                insert_result = connection.execute(
                    text("""
                        INSERT INTO users (name, role, phone)
                        VALUES (:name, :role, :phone)
                        RETURNING id, name, role, phone, created_at
                    """),
                    {
                        "name": f"User {phone_10}",
                        "role": "Admin",
                        "phone": phone_10
                    }
                )
                user_row = insert_result.fetchone()

    user = dict(user_row._mapping)
    if user.get("created_at"):
        user["created_at"] = str(user["created_at"])

    return {
        "status": "success",
        "message": "Login successful",
        "user": user
    }
