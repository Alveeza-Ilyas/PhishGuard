import re
from pydantic import BaseModel, Field, field_validator
class SignupIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(max_length=255)
    password: str = Field(min_length=8, max_length=72)
    @field_validator("email")
    @classmethod
    def _email(cls, v):
        v = v.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v): raise ValueError("Invalid email address")
        return v
    @field_validator("password")
    @classmethod
    def _pw(cls, v):
        if not (re.search(r"[A-Za-z]", v) and re.search(r"\d", v)): raise ValueError("Password needs letters and numbers")
        return v
class LoginIn(BaseModel):
    email: str = Field(max_length=255); password: str = Field(max_length=72)
class ProfileIn(BaseModel): name: str = Field(min_length=1, max_length=100)
class PasswordIn(BaseModel): current: str = Field(max_length=72); new: str = Field(min_length=8, max_length=72)
class UrlIn(BaseModel): url: str = Field(min_length=1, max_length=2048)
class EmailIn(BaseModel):
    subject: str = Field(default="", max_length=300); body: str = Field(min_length=1, max_length=20000)
class FeedbackIn(BaseModel):
    rating: int = Field(ge=1, le=5); comment: str = Field(default="", max_length=2000)
    scan_id: int | None = None; was_correct: bool | None = None
class RoleIn(BaseModel):
    role: str
    @field_validator("role")
    @classmethod
    def _r(cls, v):
        if v not in ("user", "admin"): raise ValueError("role must be user or admin")
        return v
