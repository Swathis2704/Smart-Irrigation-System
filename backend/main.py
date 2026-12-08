from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import api_router
from app.core.config import get_settings
from app.database.session import Base, SessionLocal, engine
from app.services.seed import seed_initial_data

logger = logging.getLogger("agriflow")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings = get_settings()
    if settings.SEED_DEMO_DATA:
        # Ensure tables exist when running local dev without prior alembic invocation
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_initial_data(db)
        except Exception as exc:
            logger.warning("Demo seeding skipped: %s", exc)
        finally:
            db.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.APP_NAME,
        version="0.3.0",
        description=(
            "FastAPI REST API for the AgriFlow Smart Irrigation & Water Management Platform. "
            "Supports JWT authentication, RBAC (farmer/admin), farm/field/crop/device CRUD, "
            "sensor telemetry, and irrigation status/history."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list(),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_request: Request, exc: RequestValidationError):
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "detail": "Request validation failed.",
                "errors": exc.errors(),
            },
        )

    app.include_router(api_router)
    return app


app = create_app()
