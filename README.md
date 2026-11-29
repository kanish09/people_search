# SkillFind

A MEAN stack app for finding people by the work they do: labour, carpenter, electrician, plumber, and other trades.

- **MongoDB** stores accounts and listings. If `MONGO_URI` is empty, the API starts an in-memory database and loads sample people.
- **Express** serves the REST API on port 5050.
- **Angular** is the search interface on port 4300.
- **Node.js** runs the API.

## Run

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

Open http://127.0.0.1:4300.

## Try it

Search is open to everyone. Creating or editing a listing requires an account.

Sample people are loaded on a fresh database. Any sample account signs in with password `demo1234`, for example `ravi@skillfind.local`.

## Keep data

Copy `server/.env.example` to `server/.env` and set `MONGO_URI` to your MongoDB database. Without that, listings live only until the API process stops.
