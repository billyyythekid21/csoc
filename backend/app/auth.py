import os
import secrets
from datetime import datetime, timedelta
from typing import Any

import bcrypt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User

# The signing key comes from the environment, never from the code: anyone who
# knows it can forge a login token for any account. Generate one with
#   python -c "import secrets; print(secrets.token_urlsafe(64))"
# and set SECRET_KEY in backend/.env locally and in Vercel's project settings.
SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    if os.getenv("VERCEL"):
        # Refuse to start in production rather than sign tokens with a weak key.
        raise RuntimeError("SECRET_KEY is not set. Add it in Vercel's environment variables.")
    # Local dev only: a random key per run, so logins reset when the server restarts.
    SECRET_KEY = secrets.token_urlsafe(64)
    print("WARNING: SECRET_KEY is not set; using a temporary key. Set it in backend/.env.")
ALGORITHM = "HS256"
EXPIRE_MINUTES = 60 * 24 * 7  # 1 week

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    password_bytes = plain_password.encode()
    # bcrypt raises ValueError past 72 bytes; signup never accepts such a
    # password, so it can't match any account.
    if len(password_bytes) > 72:
        return False
    return bcrypt.checkpw(password_bytes, hashed_password.encode())


def create_access_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=EXPIRE_MINUTES)
    payload = {"sub": user_id, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> Any | None:
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    return payload.get("sub")


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> Any:
    try:
        user_id = decode_access_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user
