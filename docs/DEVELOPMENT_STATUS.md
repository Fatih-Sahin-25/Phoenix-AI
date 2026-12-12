# Phoenix AI

Decision support for e-commerce operators. Local prototype for synthetic data only. See [development status](docs/DEVELOPMENT_STATUS.md) and [agent instructions](AGENTS.md).

## Local setup

Use Python 3.12 and a current Node.js LTS. In a clean project directory with a disposable SQLite database, create a virtual environment and install dependencies.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

Copy .env.example to a new local .env only if none exists. Use ENVIRONMENT=development. Keep DEMO_MODE=false unless preparing an empty sandbox. Development and test generate a process-local signing key if none is provided. Tokens then expire on restart and cannot be shared across workers. All other environments require a secret of at least 32 characters. Generate a high-entropy random value and store it privately. Set ENVIRONMENT explicitly before any deployment.

Run the API from the project root. Importing backend.main creates missing tables, so check DATABASE_URL before starting.

```sh
python -m uvicorn backend.main:app --port 8000
```

In another terminal run the frontend. The default API address is http://127.0.0.1:8000. VITE_API_URL is a public build setting. Never put secrets in Vite variables.

```sh
cd frontend
npm install
npm run build
npm run dev
```

Visit http://localhost:5173. For an isolated new sandbox, set a private PHOENIX_BOOTSTRAP_SECRET, create the first super admin through the local API documented at /docs and remove the bootstrap setting afterward. Restart the backend after changing environment variables. Demo initialization requires a super admin, development mode, explicit DEMO_MODE=true and no business records. Use a fresh sandbox for another dataset.
