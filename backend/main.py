import os
import uuid
from contextlib import asynccontextmanager
from datetime import date
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException, Response
from prometheus_fastapi_instrumentator import Instrumentator
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import Date, String, create_engine, select
from sqlalchemy.engine import URL
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker


DATABASE_URL = os.environ.get("DATABASE_URL") or URL.create(
    "mysql+pymysql",
    username=os.environ.get("MYSQL_USER", "employee"),
    password=os.environ.get("MYSQL_PASSWORD", "employee"),
    host=os.environ.get("MYSQL_HOST", "db"),
    database=os.environ.get("MYSQL_DATABASE", "employees"),
)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(150))
    email: Mapped[str] = mapped_column(String(254))
    role: Mapped[str] = mapped_column(String(150))
    department: Mapped[str] = mapped_column(String(50))
    status: Mapped[str] = mapped_column(String(20))
    joined: Mapped[date] = mapped_column(Date)
    image: Mapped[str | None] = mapped_column(String(2048), nullable=True)


NonEmptyName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]


class EmployeeInput(BaseModel):
    name: NonEmptyName
    email: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=254)]
    role: NonEmptyName
    department: Literal["Design", "Engineering", "Marketing", "People", "Product", "Sales"]
    status: Literal["Active", "On leave"]
    joined: date
    image: str | None = Field(default=None, max_length=2048)


class EmployeeOutput(EmployeeInput):
    model_config = ConfigDict(from_attributes=True)
    id: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    yield
    engine.dispose()


app = FastAPI(title="Employee Management API", lifespan=lifespan)
Instrumentator(excluded_handlers=["/metrics"]).instrument(app).expose(app, include_in_schema=False)


def get_session():
    with SessionLocal() as session:
        yield session


@app.get("/api/employees", response_model=list[EmployeeOutput])
def list_employees(session: Session = Depends(get_session)):
    return session.scalars(select(Employee).order_by(Employee.name, Employee.id)).all()


@app.post("/api/employees", response_model=EmployeeOutput, status_code=201)
def create_employee(data: EmployeeInput, session: Session = Depends(get_session)):
    employee = Employee(id=str(uuid.uuid4()), **data.model_dump())
    session.add(employee)
    session.commit()
    session.refresh(employee)
    return employee


@app.put("/api/employees/{employee_id}", response_model=EmployeeOutput)
def update_employee(employee_id: str, data: EmployeeInput, session: Session = Depends(get_session)):
    employee = session.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    for key, value in data.model_dump().items():
        setattr(employee, key, value)
    session.commit()
    session.refresh(employee)
    return employee


@app.delete("/api/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: str, session: Session = Depends(get_session)):
    employee = session.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    session.delete(employee)
    session.commit()
    return Response(status_code=204)