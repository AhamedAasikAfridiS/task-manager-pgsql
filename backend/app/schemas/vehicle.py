from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

VALID_VEHICLE_STATUSES = {"available", "maintenance", "assigned", "sold"}


class VehicleBase(BaseModel):
    make: str = Field(min_length=2, max_length=80)
    model: str = Field(min_length=1, max_length=80)
    year: int = Field(ge=1980, le=2100)
    registration_number: str = Field(min_length=3, max_length=40)
    color: str | None = Field(default=None, max_length=40)
    status: str = Field(default="available")
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("registration_number")
    @classmethod
    def normalize_registration_number(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in VALID_VEHICLE_STATUSES:
            raise ValueError(f"status must be one of: {', '.join(sorted(VALID_VEHICLE_STATUSES))}")
        return normalized


class VehicleCreate(VehicleBase):
    pass


class VehicleUpdate(BaseModel):
    make: str | None = Field(default=None, min_length=2, max_length=80)
    model: str | None = Field(default=None, min_length=1, max_length=80)
    year: int | None = Field(default=None, ge=1980, le=2100)
    registration_number: str | None = Field(default=None, min_length=3, max_length=40)
    color: str | None = Field(default=None, max_length=40)
    status: str | None = None
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("registration_number")
    @classmethod
    def normalize_registration_number(cls, value: str | None) -> str | None:
        return value.strip().upper() if value else value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is None:
            return value
        normalized = value.strip().lower()
        if normalized not in VALID_VEHICLE_STATUSES:
            raise ValueError(f"status must be one of: {', '.join(sorted(VALID_VEHICLE_STATUSES))}")
        return normalized


class VehicleRead(VehicleBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
