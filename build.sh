#!/usr/bin/env bash
# Exit on error
set -o errexit

# build client
cd project2/client
npm install
npm run build

cd ..
cd ..

# build server
cd project2/server

# Modify this line as needed for your package manager (pip, poetry, etc.)
pip install -r requirements.txt

# Convert static asset files
python manage.py collectstatic --no-input

# delete the old database
rm -f db.sqlite3

# Delete any existing database migrations without deleting the folder
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete

# Apply any outstanding database migrations
yes | python manage.py flush
python manage.py makemigrations
python manage.py migrate
python manage.py sqlmigrate spotifywrapped 0001