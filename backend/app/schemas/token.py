from pydantic import BaseModel, EmailStr

from app.schemas.user import UserRead


class TokenPayload(BaseModel):
    email: EmailStr | None = None


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserRead
