import os
import sys
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[1]
TEST_DB = BACKEND_DIR / "test_smart_expense.db"

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ.setdefault("DATABASE_URL", f"sqlite:///{TEST_DB}")
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "10080")

if TEST_DB.exists():
    TEST_DB.unlink()
