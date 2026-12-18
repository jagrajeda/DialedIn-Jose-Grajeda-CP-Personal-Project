# Uses an official lightweight Python 3.12 Linux image as the container base
FROM python:3.12-slim

# Prevents Python from writing .pyc bytecode files to disk inside the container
ENV PYTHONDONTWRITEBYTECODE=1

# Forces stdout/stderr logs to print immediately in Docker logs instead of buffering
ENV PYTHONUNBUFFERED=1

# Sets /app as the working directory inside the container for all subsequent commands
WORKDIR /app

# Copies only requirements.txt first so Docker caches installed packages unless dependencies change
COPY requirements.txt .

# Installs your Python packages inside the container without saving pip cache files
RUN pip install --no-cache-dir -r requirements.txt

# Copies the rest of your backend/ folder (manage.py, dialedin_proj/, apps) into /app
COPY . .

# Default production command (used on AWS EC2); docker-compose.yml will override this for local dev
CMD ["gunicorn", "dialedin_proj.wsgi:application", "--bind", "0.0.0.0:8000"]