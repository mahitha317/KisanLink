FROM node:22-bookworm

# Install Python and required system packages
RUN apt-get update \
    && apt-get install -y python3 python3-venv curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy project
COPY . .

# Install Node backend dependencies
WORKDIR /app/backend
RUN npm install

# Build TypeScript backend
RUN npm run build

# Create Python virtual environment
WORKDIR /app/intelligence
RUN python3 -m venv .venv

# Install AI dependencies
RUN .venv/bin/pip install --no-cache-dir --upgrade pip \
    && .venv/bin/pip install --no-cache-dir -r requirements.txt

# Make Python available as "python"
RUN ln -sf /app/intelligence/.venv/bin/python /usr/local/bin/python

# Return to backend
WORKDIR /app/backend

# Render provides PORT
EXPOSE 10000

CMD ["npm", "start"]