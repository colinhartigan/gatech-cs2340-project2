# cs2340-project2

### how to set up

-   clone the repository
-   make sure you have [node](https://nodejs.org/en) installed
-   set up a python virtual environment in /project2/server

```
cd project2/client
npm install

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
