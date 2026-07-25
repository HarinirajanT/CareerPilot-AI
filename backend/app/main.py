from fastapi import FastAPI

app = FastAPI(
    title="CareerPilot AI API",
    description="Backend API for CareerPilot AI",
    version="0.1.0"
)


@app.get("/")
def root():
    return {
        "message": "CareerPilot AI API is running 🚀",
        "status": "success",
        "version": "0.1.0"
    }