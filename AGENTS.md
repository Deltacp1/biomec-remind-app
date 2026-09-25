# Project architecture

- Keep the weekly and monthly activity views within `/semana`, sharing the existing activity fetch and date data; this avoids duplicate sources of truth for the two views.