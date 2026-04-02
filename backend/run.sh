#!/bin/bash

# Exit on any error
set -e

MODE="$1"

if [ "$MODE" = "clean" ]; then
  echo "Running in CLEAN mode: Installing dependencies, resetting DB, migrating, seeding, and starting server..."

  # 1. Install dependencies
  echo "Installing dependencies..."
  npm install

  # 2. Reset Prisma database (DANGER: Deletes all data!)
  echo "Resetting the database..."
  npx prisma migrate reset --force

  # 3. Seed the database
  echo "Seeding the database..."
  npm run prisma:seed

  echo "Setup complete. Starting the backend server..."
  npm run dev

elif [ -z "$MODE" ]; then
  echo "Starting the backend server..."
  npm run dev

else
  echo "Usage: ./run.sh [clean]"
  echo "  clean: Install dependencies, reset DB, migrate, seed, and start server."
  echo "  (no argument): Just start the server."
  exit 1
fi
