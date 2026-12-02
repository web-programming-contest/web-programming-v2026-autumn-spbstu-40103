from __future__ import annotations

import json
import os
import secrets
import sqlite3
import hashlib
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DB_PATH = Path(os.getenv("DATABASE_PATH", DATA_DIR / "gadget_hub.sqlite3"))
GOODS_JSON = DATA_DIR / "goods.json"
app = FastAPI(title="Gadget Hub API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


def connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def password_hash(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 310_000)
    return f"pbkdf2_sha256$310000${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, iterations, salt_hex, digest_hex = stored_hash.split("$")
        if algorithm != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), int(iterations))
        return secrets.compare_digest(digest.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def init_db() -> None:
    with connect() as db:
        db.executescript("""
          CREATE TABLE IF NOT EXISTS goods (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL,
            category TEXT NOT NULL, color TEXT NOT NULL, rating REAL NOT NULL,
            isNew INTEGER NOT NULL, isHit INTEGER NOT NULL, description TEXT NOT NULL,
            specs TEXT NOT NULL, image TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, username TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS users (
            username TEXT PRIMARY KEY, password_hash TEXT NOT NULL, created_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, date TEXT NOT NULL,
            itemCount INTEGER NOT NULL, total INTEGER NOT NULL, customer TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS order_items (
            order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
            good_id INTEGER NOT NULL, name TEXT NOT NULL, price INTEGER NOT NULL,
            quantity INTEGER NOT NULL, image TEXT NOT NULL
          );
        """)
        count = db.execute("SELECT COUNT(*) FROM goods").fetchone()[0]
        if count == 0:
            source = json.loads(GOODS_JSON.read_text(encoding="utf-8"))
            db.executemany("INSERT INTO goods VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
                (g["id"], g["name"], g["price"], g["category"], g["color"], g["rating"], int(g["isNew"]), int(g["isHit"]), g["description"], json.dumps(g["specs"], ensure_ascii=False), g["image"])
                for g in source
            ])
        user_count = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if user_count == 0:
            now = datetime.now(timezone.utc).isoformat()
            db.executemany("INSERT INTO users(username, password_hash, created_at) VALUES (?, ?, ?)", [
                ("admin", password_hash("admin123"), now),
                ("demo", password_hash("demo123"), now),
            ])


@app.on_event("startup")
def startup() -> None:
    init_db()


def public_good(row: sqlite3.Row) -> dict[str, Any]:
    item = dict(row)
    item["isNew"] = bool(item["isNew"])
    item["isHit"] = bool(item["isHit"])
    item["specs"] = json.loads(item["specs"])
    return item


def current_user(authorization: str | None = Header(default=None)) -> str:
    token = (authorization or "").removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(401, "Требуется авторизация")
    with connect() as db:
        row = db.execute("SELECT username FROM sessions WHERE token = ?", (token,)).fetchone()
    if not row:
        raise HTTPException(401, "Требуется авторизация")
    return row["username"]


class LoginBody(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)


class OrderItem(BaseModel):
    id: int
    quantity: int = Field(ge=1, le=999)


class Customer(BaseModel):
    email: str = ""
    phone: str = ""
    delivery: str = "pickup"
    address: str = ""
    payment: str = ""
    giftWrap: bool = False


class OrderBody(BaseModel):
    items: list[OrderItem]
    customer: Customer


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/login")
def login(body: LoginBody) -> dict[str, Any]:
    with connect() as db:
        row = db.execute("SELECT username, password_hash FROM users WHERE username = ?", (body.username,)).fetchone()
    if not row or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(401, "Такого пользователя нет, возможно неправильный логин или пароль — проверьте данные")
    token = secrets.token_urlsafe(32)
    with connect() as db:
        db.execute("INSERT INTO sessions(token, username) VALUES (?, ?)", (token, row["username"]))
    return {"token": token, "user": {"username": row["username"]}}


@app.post("/api/logout")
def logout(user: str = Depends(current_user), authorization: str | None = Header(default=None)) -> dict[str, bool]:
    token = (authorization or "").removeprefix("Bearer ").strip()
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (token,))
    return {"ok": True}


@app.get("/api/goods")
def goods() -> list[dict[str, Any]]:
    with connect() as db:
        return [public_good(row) for row in db.execute("SELECT * FROM goods ORDER BY id")]


@app.get("/api/orders")
def orders(user: str = Depends(current_user)) -> list[dict[str, Any]]:
    with connect() as db:
        rows = db.execute("SELECT * FROM orders WHERE username = ? ORDER BY id DESC", (user,)).fetchall()
        result = []
        for order in rows:
            item = dict(order)
            item["customer"] = json.loads(item["customer"])
            item["items"] = [dict(row) for row in db.execute("SELECT good_id AS id, name, price, quantity, image FROM order_items WHERE order_id = ?", (item["id"],))]
            result.append(item)
        return result


@app.post("/api/orders", status_code=201)
def create_order(body: OrderBody, user: str = Depends(current_user)) -> dict[str, Any]:
    customer = body.customer
    if not body.items:
        raise HTTPException(400, "Корзина пуста")
    if not customer.phone or (customer.delivery == "delivery" and not customer.address):
        raise HTTPException(400, "Проверьте данные для оформления заказа")
    with connect() as db:
        normalized = []
        for item in body.items:
            product = db.execute("SELECT * FROM goods WHERE id = ?", (item.id,)).fetchone()
            if not product:
                raise HTTPException(400, "Некорректный товар в заказе")
            normalized.append({"id": product["id"], "name": product["name"], "price": product["price"], "quantity": item.quantity, "image": product["image"]})
        count = sum(item["quantity"] for item in normalized)
        total = sum(item["price"] * item["quantity"] for item in normalized)
        date = datetime.now(timezone.utc).isoformat()
        cursor = db.execute("INSERT INTO orders(username, date, itemCount, total, customer) VALUES (?, ?, ?, ?, ?)", (user, date, count, total, json.dumps(customer.model_dump(), ensure_ascii=False)))
        order_id = cursor.lastrowid
        db.executemany("INSERT INTO order_items(order_id, good_id, name, price, quantity, image) VALUES (?, ?, ?, ?, ?, ?)", [(order_id, item["id"], item["name"], item["price"], item["quantity"], item["image"]) for item in normalized])
    return {"id": order_id, "date": date, "items": normalized, "itemCount": count, "total": total, "customer": customer.model_dump()}
