# cs2340-project2

### how to set up

-   clone the repository
-   make sure you have [node](https://nodejs.org/en) installed
-   set up a python virtual environment in /project2/server

```
cd project2/client
npm install

cd ..
cd ..

cd project2/server
python -m pip install -r requirements.txt
```

create a .env file and paste the spotify credentials colin sent on discord

### how to run

-   open 2 terminals

in the first terminal:

```
cd project2/client
npm run dev
```

in the second terminal:

```
cd project2/server
python manage.py runserver
```

### how to deploy

1. merge changes to `main`

2. merge `main` to `prod`. make sure you don't edit `settings.py` on `prod`, it has settings specific to the production environment.

the deployment might take a few minutes to complete. make sure you set `DEBUG = True` when you continue working on stuff
