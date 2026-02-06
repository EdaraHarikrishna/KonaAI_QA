
# 2026-02-04
# Official Dockerfile for CI/CD Pipeline
# Base Image: Playwright Official (Includes Browser + Dependencies)

FROM mcr.microsoft.com/playwright:v1.49.0-jammy

# 1. Set Working Directory
WORKDIR /app

# 2. Copy Package Files
COPY package*.json ./

# 3. Install Dependencies (Clean Install)
RUN npm ci

# 4. Copy Source Code
COPY . .

# 5. Environment Config
ENV CI=true
ENV AUTO_HEAL=false 
# Healing disabled in CI to prevent false positives, we want hard failures here.

# 6. Default Command
CMD ["npm", "run", "test"]
