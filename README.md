# CodeSandbox — Secure Code Execution Platform

A production-ready, web-based code execution platform with Docker sandboxing, multi-language support, and a test case engine.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser (React + Monaco Editor)                        │
│  ┌──────────────────┬──────────────────────────────┐   │
│  │  Code Editor 70% │  Output / Input / Tests  30% │   │
│  └──────────────────┴──────────────────────────────┘   │
│  └─────────────── Control Bar ──────────────────────┘   │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP /api
┌────────────────────────▼────────────────────────────────┐
│  Express Backend (Node.js)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │  /run    │  │  /test   │  │  /snippets /history  │  │
│  └────┬─────┘  └────┬─────┘  └──────────────────────┘  │
│       └──────┬───────┘                                  │
│         BullMQ Queue                                    │
│              │                                          │
│         Worker Process                                  │
│              │                                          │
│    ┌─────────▼──────────┐                              │
│    │  Docker Service    │  ← spawns sibling containers │
│    └────────────────────┘                              │
└─────────────────────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│  Sandbox Container (per execution)                      │
│  • --network none   • --read-only   • --memory 128m     │
│  • --cpus 0.5       • --pids-limit 64                   │
│  • --cap-drop ALL   • --user nobody                     │
│  • Auto-removed after execution                         │
└─────────────────────────────────────────────────────────┘
```

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local dev)

### 1. Build sandbox images (one-time)

```bash
chmod +x build-images.sh
./build-images.sh
```

### 2. Start with Docker Compose

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Redis: localhost:6379

### 3. Local development

**Backend:**
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Reference

### POST /api/run
Execute code and return output.

```json
{
  "language": "python",
  "code": "print('hello')",
  "input": ""
}
```

Response:
```json
{
  "success": true,
  "data": {
    "stdout": "hello\n",
    "stderr": "",
    "exitCode": 0,
    "executionTime": 312,
    "timedOut": false,
    "status": "success"
  }
}
```

### POST /api/test
Run code against test cases.

```json
{
  "language": "python",
  "code": "n = int(input()); print(n * 2)",
  "testCases": [
    { "id": "1", "label": "Basic", "input": "5", "expectedOutput": "10" }
  ]
}
```

### GET /api/history
Returns last 50 execution records.

### POST /api/snippets
Save a code snippet.

### GET /api/snippets
List all saved snippets.

## Security Model

| Measure | Implementation |
|---|---|
| Network isolation | `--network none` |
| Read-only filesystem | `--read-only` + `--tmpfs /tmp` |
| Memory limit | `--memory 128m --memory-swap 128m` |
| CPU limit | `--cpus 0.5` |
| Process limit | `--pids-limit 64` |
| Capability drop | `--cap-drop ALL` |
| Non-root execution | `--user 65534:65534` (nobody) |
| Execution timeout | `timeout 5s` inside container + host AbortController |
| Input sanitization | Null-byte stripping, length limits |
| Rate limiting | 30 executions/min per IP |
| Output cap | 100 KB stdout, 10 KB stderr |

## Supported Languages

| Language | Image | Runtime |
|---|---|---|
| Python | `cep-python:latest` | Python 3.12 |
| JavaScript | `cep-javascript:latest` | Node.js 20 |
| C++ | `cep-cpp:latest` | GCC 13 |

## Project Structure

```
code-execution-platform/
├── frontend/          # React + Vite + Tailwind + Monaco
├── backend/
│   ├── controllers/   # Request handlers
│   ├── services/      # Business logic (docker, execution, snippets)
│   ├── docker/        # Sandbox Dockerfiles (python/js/cpp)
│   ├── queue/         # BullMQ queue setup
│   ├── workers/       # Execution worker
│   ├── routes/        # Express routes
│   ├── middleware/     # Error handler, rate limiter
│   └── utils/         # Logger, sanitizer
├── build-images.sh    # Build sandbox images
└── docker-compose.yml
```
