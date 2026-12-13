import os
import tempfile

# Set before the app is imported. No test calls the real AI service.
os.environ.update(
    DATABASE_URL=f"sqlite:///{tempfile.mkdtemp()}/test.db",
    SECRET_KEY="test-secret-key-that-is-long-enough-000",
    GROQ_API_KEY="test",
    SIGNUP_CODE="",
    DAILY_AI_LIMIT="20",
)
