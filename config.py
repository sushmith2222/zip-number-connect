
import os

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY") or "zip-number-connect-secret-key"
    DEBUG = True
