from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.vehicle import Vehicle
from app.schemas.vehicle import VehicleCreate, VehicleUpdate


def list_vehicles(db: Session, owner_id: int, status_filter: str | None = None) -> list[Vehicle]:
    statement = select(Vehicle).where(Vehicle.owner_id == owner_id).order_by(Vehicle.created_at.desc())
    if status_filter:
        statement = statement.where(Vehicle.status == status_filter.lower())
    return list(db.scalars(statement).all())


def get_vehicle_for_owner(db: Session, vehicle_id: int, owner_id: int) -> Vehicle | None:
    return db.scalar(select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.owner_id == owner_id))


def get_vehicle_by_registration(db: Session, registration_number: str) -> Vehicle | None:
    return db.scalar(select(Vehicle).where(Vehicle.registration_number == registration_number.upper()))


def create_vehicle(db: Session, payload: VehicleCreate, owner_id: int) -> Vehicle:
    vehicle = Vehicle(owner_id=owner_id, **payload.model_dump())
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle


def update_vehicle(db: Session, vehicle: Vehicle, payload: VehicleUpdate) -> Vehicle:
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(vehicle, field, value)
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle


def delete_vehicle(db: Session, vehicle: Vehicle) -> None:
    db.delete(vehicle)
    db.commit()
