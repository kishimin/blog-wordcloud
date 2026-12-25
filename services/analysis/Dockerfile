FROM python:3.12.11-slim-bookworm

# Install uv.
COPY --from=ghcr.io/astral-sh/uv:0.13.4 /uv /uvx /bin/

# Copy the application into the container.
COPY . /services/analysis

# Install the application dependencies.
WORKDIR /services/analysis
RUN uv sync --frozen --no-cache

# Build user dictionary
RUN SYSTEM_DIC=$(.venv/bin/python -c "from pathlib import Path; import sudachidict_core; print(Path(sudachidict_core.__file__).parent / 'resources/system.dic')") \
    && .venv/bin/sudachipy ubuild -s "$SYSTEM_DIC" -o dict/user_dict.dic dict/user_dict.csv \
    && test -s dict/user_dict.dic

# Run the application.
CMD [".venv/bin/fastapi", "run", "main.py", "--port", "80", "--host", "0.0.0.0"]