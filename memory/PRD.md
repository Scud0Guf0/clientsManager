# Task Manager - Gestore Scadenze Clienti

## Problem Statement
Applicazione per gestire task a lungo termine con clienti. Anagrafica clienti semplice con timeline orizzontale nella home page dove aggiungere scadenze. Solo titolo e data per le scadenze, colore timeline personalizzabile per cliente.

## User Persona
- Professionisti/freelancer che gestiscono clienti multipli con scadenze a lungo termine
- Piccole agenzie che necessitano di tracciare deliverable per più clienti

## Core Requirements
- Anagrafica clienti basilare (nome, email, telefono)
- Timeline orizzontale per ogni cliente
- Scadenze con solo titolo e data
- Colore timeline personalizzabile
- Nessuna autenticazione

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **Database**: MongoDB (collection: clients con deadlines embedded)

## What's Been Implemented (Dicembre 2025)
- ✅ CRUD completo clienti (create, read, update, delete)
- ✅ CRUD scadenze (create, delete)
- ✅ Timeline orizzontale con nodi cliccabili
- ✅ 5 colori timeline personalizzabili
- ✅ Dashboard con statistiche (clienti/scadenze)
- ✅ Empty state elegante
- ✅ Toast notifications
- ✅ UI responsive in italiano
- ✅ Animazioni micro-interazioni

## API Endpoints
- GET /api/clients - lista clienti
- POST /api/clients - crea cliente
- PUT /api/clients/{id} - modifica cliente
- DELETE /api/clients/{id} - elimina cliente
- POST /api/clients/{id}/deadlines - aggiunge scadenza
- DELETE /api/clients/{id}/deadlines/{deadline_id} - elimina scadenza
- GET /api/colors - colori disponibili

## Backlog (P1/P2)
- P1: Filtro/ricerca clienti
- P1: Export dati in CSV
- P2: Note aggiuntive per scadenze
- P2: Notifiche email scadenze imminenti
- P2: Drag & drop per riordinare timeline
