import logging

from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.schemas.auth import RegisterRequest
from app.schemas.vehicle import VehicleCreate
from app.services.user_service import create_user, get_user_by_email
from app.services.vehicle_service import create_vehicle, get_vehicle_by_registration

logger = logging.getLogger(__name__)

DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "DemoPass123!"


def seed_database(db: Session) -> None:
    user = get_user_by_email(db, DEMO_EMAIL)
    if user is None:
        user = create_user(
            db,
            RegisterRequest(
                email=DEMO_EMAIL,
                full_name="Demo User",
                password=DEMO_PASSWORD,
            ),
        )
        logger.info("Created demo user %s", DEMO_EMAIL)

    sample_vehicles = [
        VehicleCreate(
            make="Toyota",
            model="Corolla",
            year=2021,
            registration_number="DEMO-001",
            color="White",
            status="available",
            notes="Pool car used for office visits.",
        ),
        VehicleCreate(
            make="Ford",
            model="Transit",
            year=2020,
            registration_number="DEMO-002",
            color="Blue",
            status="maintenance",
            notes="Scheduled oil change and tire inspection.",
        ),
        VehicleCreate(
            make="Hyundai",
            model="Ioniq 5",
            year=2023,
            registration_number="DEMO-003",
            color="Gray",
            status="available",
            notes="Electric vehicle assigned to field operations.",
        ),
    ]

    for vehicle in sample_vehicles:
        if get_vehicle_by_registration(db, vehicle.registration_number) is None:
            create_vehicle(db, vehicle, owner_id=user.id)
            logger.info("Created sample vehicle %s", vehicle.registration_number)


def main() -> None:
    with SessionLocal() as db:
        seed_database(db)


if __name__ == "__main__":
    main()
