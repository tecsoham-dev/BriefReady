from pydantic import BaseModel, Field


class ClientAnswer(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=5000)


class ClientCorrection(BaseModel):
    requirement: str = Field(min_length=1, max_length=2000)
    corrected_requirement: str = Field(min_length=1, max_length=2000)
    reason: str = Field(default="", max_length=2000)


class ClientReviewSubmission(BaseModel):
    client_name: str = Field(default="Client", max_length=100)
    answers: list[ClientAnswer] = Field(default_factory=list)
    corrections: list[ClientCorrection] = Field(default_factory=list)
    comments: str = Field(default="", max_length=5000)