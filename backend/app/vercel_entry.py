"""Vercel entrypoint: serves the API under /api.

Vercel Services forwards /api/* to this container without stripping the
prefix, so the app is mounted at /api here. Local dev keeps using
app.main:app with routes at the root.
"""
from starlette.applications import Starlette
from starlette.routing import Mount

from app.main import app as api

app = Starlette(routes=[Mount("/api", app=api)])
