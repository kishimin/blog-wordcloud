<div id="top"></div>

# blog-wordcloud

Generate and download a Japanese word cloud from a group member's public blog posts.

## Tech Stack

![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6.svg?logo=typescript&style=for-the-badge&logoColor=white)
![Python](https://img.shields.io/badge/-Python-3776AB.svg?logo=python&style=for-the-badge&logoColor=white)
![React](https://img.shields.io/badge/-React-61DAFB.svg?logo=react&style=for-the-badge&logoColor=black)
![Hono](https://img.shields.io/badge/-Hono-E36002.svg?logo=hono&style=for-the-badge&logoColor=white)
![FastAPI](https://img.shields.io/badge/-FastAPI-009688.svg?logo=fastapi&style=for-the-badge&logoColor=white)
![SudachiPy](https://img.shields.io/badge/-SudachiPy-000000.svg?style=for-the-badge)

## Table of Contents

1. [About the Project](#about-the-project)
2. [Environment](#environment)
3. [Directory Structure](#directory-structure)
4. [Getting Started](#getting-started)
5. [Usage](#usage)
6. [API Endpoints](#api-endpoints)
7. [Available Commands](#available-commands)
8. [Troubleshooting](#troubleshooting)

## About the Project

- **Kotogumo** is an unofficial fan project that visualizes words used in Japanese blogs.
- A **source** is a group. Its `sourceId` determines which members appear in the selector.
- An **entity** is a blog author. Its `entityId` identifies the posts used to generate an image.

The React app asks the Hono API for groups, members and images. Hono gets the lists
from an external collector and forwards image requests to the FastAPI analysis
service. The collector runs separately from this repository.

The analysis service combines article bodies and titles, removes HTML tags,
decodes character references and strips URLs. SudachiPy uses split mode C and
a [user dictionary](services/analysis/dict/user_dict.csv) to keep names together.
After filtering by part of speech and removing stop words, the standard cloud
shows up to 100 terms in a 1280 × 720 PNG. The service can also use an uploaded
image as a mask.

<p align="right">(<a href="#top">back to top</a>)</p>

## Environment

| Language / Framework | Version |
| --- | --- |
| Bun | 1.3.13 (CI) |
| Node.js | 22 (CI) |
| TypeScript | 6.0.3 (frontend), 7.0.2 (backend and schemas) |
| React | 19.3.1 |
| Vite | 8.3.4 |
| Hono | 4.13.13 |
| Python | >=3.12 (3.12.11 in Docker) |
| FastAPI | 0.142.2 |
| SudachiPy | 0.7.0 |
| SudachiDict-core | 20260723.1 |
| wordcloud | 1.9.6 |

See the [Bun workspace](app/package.json), [Bun lockfile](app/bun.lock),
[Python project](services/analysis/pyproject.toml) and [uv lockfile](services/analysis/uv.lock)
for the full dependency lists. The [Dockerfile](services/analysis/Dockerfile)
provides Python and uv for the container setup below.

<p align="right">(<a href="#top">back to top</a>)</p>

## Directory Structure

```text
blog-wordcloud/
├── .github/workflows/
├── app/
│   ├── backend/
│   ├── frontend/
│   ├── schemas/
│   ├── types/
│   ├── bun.lock
│   └── package.json
└── services/
    └── analysis/
        ├── analysis/
        ├── dict/
        ├── tests/
        ├── Dockerfile
        ├── analyze.py
        ├── main.py
        ├── pyproject.toml
        ├── sudachi.json
        └── uv.lock
```

### Main Directories

| Directory | Purpose |
| --- | --- |
| [.github/workflows](.github/workflows) | CI workflows for the TypeScript workspaces. |
| [app/backend](app/backend) | Hono routes for group lists, member lists and PNG responses. |
| [app/frontend](app/frontend) | React pages, member selection and image downloads. |
| [app/schemas](app/schemas) | Shared request and response schemas. |
| [app/types](app/types) | Environment types for the API. |
| [services/analysis/analysis](services/analysis/analysis) | Configuration, text utilities and the bundled Japanese font. |
| [services/analysis/dict](services/analysis/dict) | CSV entries compiled into the Sudachi user dictionary. |
| [services/analysis/tests](services/analysis/tests) | Analysis service and image route tests. |

<p align="right">(<a href="#top">back to top</a>)</p>

## Getting Started

### Prerequisites

Install Git, Bun, Node.js and Docker. You need a collector URL reachable from
both the host and the analysis container. The collector must provide these routes:

| Collector request | Expected JSON |
| --- | --- |
| `GET /sources` | A `sources` array with `id` and `name`. |
| `GET /entities?source_id={id}` | An `entities` array with `id`, `source_id`, `name` and `is_active`. |
| `GET /entities/{id}/records` | An object whose values are arrays of posts with `body` and `title`. |

### Clone the Repository

```bash
git clone https://github.com/kishimin/blog-wordcloud.git
cd blog-wordcloud
```

### Configure the Services

Copy the examples from the repository root. Keep existing local settings if you
already have these files.

Windows PowerShell:

```powershell
Copy-Item app/.env.example app/.env
Copy-Item app/frontend/.env.example app/frontend/.env
Copy-Item services/analysis/.env.example services/analysis/.env
```

macOS or Linux:

```bash
cp app/.env.example app/.env
cp app/frontend/.env.example app/frontend/.env
cp services/analysis/.env.example services/analysis/.env
```

Replace `<collector-base-url>` in both files below with the collector's base URL
without a trailing slash. Use a host address the container can reach.

In `services/analysis/.env`:

```dotenv
SLOPE_COLLECTOR_URL=<collector-base-url>
```

In `app/.env`, add the frontend origin alongside the two API URLs.
The backend compares it with the browser's exact origin.

```dotenv
KOTOGUMO_FAST_API_URL=http://127.0.0.1:8004
SLOPE_COLLECTOR_FAST_API_URL=<collector-base-url>
KOTOGUMO_FRONTEND_URL=http://127.0.0.1:5173
```

In `app/frontend/.env`, set the API base URL and the labels shown in the form.

```dotenv
VITE_API_URL=http://localhost:3000
VITE_SOURCE_JA_LABEL=グループ
VITE_ENTITY_JA_LABEL=メンバー
```

### Install Workspace Dependencies

Install all three Bun workspaces from the repository root.

```bash
cd app
bun install --frozen-lockfile
cd ..
```

### Start the Analysis Container

Run from the repository root. The build installs the locked Python packages and
compiles the user dictionary. Repeat the build after editing the CSV and restart
the container with the new image.

```bash
docker build -t blog-wordcloud-analysis services/analysis
docker run --rm --env-file services/analysis/.env -p 127.0.0.1:8004:80 blog-wordcloud-analysis
```

### Start the API

In a second terminal at the repository root, start Hono. The backend development
script runs from `app` so Bun reads `app/.env`. Open [Swagger UI](http://localhost:3000/docs/ui)
to browse the API.

```bash
cd app/backend
bun run dev
```

### Start the Frontend

In a third terminal at the repository root, start Vite and open
[http://127.0.0.1:5173](http://127.0.0.1:5173). Keep the host and port aligned
with `KOTOGUMO_FRONTEND_URL`.

```bash
cd app/frontend
bun run dev --host 127.0.0.1 --port 5173 --strictPort
```

<p align="right">(<a href="#top">back to top</a>)</p>

## Usage

### Download a Word Cloud

Select a group, choose a member and submit the form. When the preview appears,
select **画像をダウンロード** to save the PNG.

### Save an Image from Python

Run this example in a Python interpreter with the local services running.
It lists the available groups and members so you can choose an ID from your collector.

```python
import json
from pathlib import Path
from urllib.request import urlopen

api = "http://localhost:3000"
with urlopen(f"{api}/collectors/sources") as response:
    for group in json.load(response):
        print(group["id"], group["name"])

source_id = int(input("Group ID: "))
with urlopen(f"{api}/collectors/entities?sourceId={source_id}") as response:
    for member in json.load(response):
        print(member["id"], member["name"])

entity_id = int(input("Member ID: "))
with urlopen(f"{api}/images/{entity_id}") as response:
    Path(f"{entity_id}.png").write_bytes(response.read())
```

<p align="right">(<a href="#top">back to top</a>)</p>

## API Endpoints

The browser calls Hono at `http://localhost:3000`. The analysis container
listens on port 80, mapped to `http://127.0.0.1:8004` in the example above.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Hono returns `{"status":"ok"}`. |
| GET | `/collectors/sources` | List groups as a JSON array. |
| GET | `/collectors/entities?sourceId={sourceId}` | List members of a group, including their `isActive` status. |
| GET | `/images/{entityId}` | Return a PNG through Hono. |
| GET | `/docs/json` | Read the Hono OpenAPI document. |
| GET | `/docs/ui` | Open the Hono Swagger UI. |
| GET | `/health` (FastAPI) | Return `{"message":"OK"}` directly from the analysis service. |
| GET | `/images/{entity_id}` (FastAPI) | Generate a standard PNG directly. |
| POST | `/images/{entity_id}` (FastAPI) | Generate a PNG for a publication period. |
| POST | `/images/frame-file/{entity_id}` (FastAPI) | Generate a PNG using an uploaded mask. |

### Request Body

For a standard word cloud, send JSON directly to FastAPI. The following
request includes posts published from October 1 through October 7 in Japan
(Asia/Tokyo), including both days.

```http
POST /images/19 HTTP/1.1
Content-Type: application/json

{"from":"2026-10-01","to":"2026-10-07"}
```

Use `YYYY-MM-DD` for each date. Omit either bound for an open-ended period
or send `{}` for all posts. Invalid dates, a start after the end, and periods
with no articles or usable words return HTTP 422. The collector must support
`from` and `to` on `GET /entities/{entity_id}/records`.

For a mask, send the file directly to the analysis service as `multipart/form-data`.

| Field | Required | Default | Description |
| --- | --- | --- | --- |
| `image_file` | Yes | None | An image that Pillow can decode. The mask determines the output dimensions. |

Hono accepts positive decimal IDs without leading zeros. Invalid ID formats
return HTTP 400. Hono returns HTTP 500 if it cannot retrieve a collector list
and forwards HTTP 422 from the analysis image route. FastAPI returns HTTP 422
for a missing file or a non-integer path parameter. Files larger than 10 MiB
(10,485,760 bytes) return HTTP **402** in the current implementation.

<p align="right">(<a href="#top">back to top</a>)</p>

## Available Commands

| Command | Working directory | Description |
| --- | --- | --- |
| `bun install --frozen-lockfile` | `app/` | Install workspace dependencies from the lockfile. |
| `bun run dev` | `app/backend/` | Start the Hono API. |
| `bun run dev --host 127.0.0.1 --port 5173 --strictPort` | `app/frontend/` | Start the frontend at the configured origin. |
| `bun run build` | `app/frontend/` | Compile TypeScript and build the frontend assets. |
| `bun run preview` | `app/frontend/` | Preview the built frontend. |
| `bun run storybook` | `app/frontend/` | Browse the component stories on port 6006. |

<p align="right">(<a href="#top">back to top</a>)</p>

## Troubleshooting

### 取得に失敗しました

If the collector is reachable but the browser blocks the API response, compare
the address bar with `KOTOGUMO_FRONTEND_URL`. The backend compares the entire
origin, including the hostname and port. Restart the backend after editing
`app/.env`.

```dotenv
KOTOGUMO_FRONTEND_URL=http://127.0.0.1:5173
```

### 画像の取得に失敗しました

The browser gets groups through Hono, while FastAPI fetches article records separately.
Check that `KOTOGUMO_FAST_API_URL` points to the mapped host port and that
`SLOPE_COLLECTOR_URL` is reachable from the container. Recreate the container
after changing its environment file.

```dotenv
KOTOGUMO_FAST_API_URL=http://127.0.0.1:8004
```

<p align="right">(<a href="#top">back to top</a>)</p>
