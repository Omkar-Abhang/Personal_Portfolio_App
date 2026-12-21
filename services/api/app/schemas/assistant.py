from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    TypeAdapter,
    ValidationError,
    field_validator,
    model_validator,
)

USER_MESSAGE_MAX = 1000
# Keep in sync with MAX_ASSISTANT_CHARS in apps/web/src/lib/assistantApi.js.
ASSISTANT_MESSAGE_MAX = 2000

_http_url = TypeAdapter(HttpUrl)


class AssistantStatus(BaseModel):
    enabled: bool


class ChatMessage(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    role: Literal["user", "assistant"]
    content: str = Field(max_length=ASSISTANT_MESSAGE_MAX)

    @model_validator(mode="after")
    def check_user_length(self) -> "ChatMessage":
        if self.role == "user" and not 1 <= len(self.content) <= USER_MESSAGE_MAX:
            raise ValueError(f"user messages must be 1-{USER_MESSAGE_MAX} characters")
        return self


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)
    # Honeypot: hidden in the UI, so only bots fill it.
    website: str = Field(default="", max_length=200)

    @model_validator(mode="after")
    def check_turn_order(self) -> "ChatRequest":
        if self.messages[0].role != "user" or self.messages[-1].role != "user":
            raise ValueError("conversation must start and end with a user message")
        for prev, cur in zip(self.messages, self.messages[1:], strict=False):
            if prev.role == cur.role:
                raise ValueError("message roles must alternate")
        return self


class JobLeadIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    role: str = Field(min_length=2, max_length=120)
    company: str = Field(min_length=1, max_length=120)
    jd_url: str | None = Field(default=None, max_length=500)
    contact_name: str = Field(min_length=1, max_length=120)
    contact_email: EmailStr
    message: str | None = Field(default=None, max_length=2000)
    website: str = Field(default="", max_length=200)

    @field_validator("jd_url", "message", mode="after")
    @classmethod
    def blank_to_none(cls, value: str | None) -> str | None:
        # Forms send "" for untouched optional fields; store that as NULL.
        return value or None

    @field_validator("jd_url", mode="after")
    @classmethod
    def check_http_url(cls, value: str | None) -> str | None:
        # Validate with HttpUrl (http/https only) but store what the visitor typed, unnormalised.
        if value is not None:
            try:
                _http_url.validate_python(value)
            except ValidationError:
                raise ValueError("must be an http(s) URL") from None
        return value

    @field_validator("contact_email", mode="after")
    @classmethod
    def check_email_length(cls, value: str) -> str:
        if len(value) > 254:
            raise ValueError("email must be at most 254 characters")
        return value


class JobLeadCreated(BaseModel):
    ok: Literal[True] = True
