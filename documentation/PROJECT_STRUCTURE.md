# Project Structure

## Final Submission Structure

```text
Dhiti/
├── backend/
│   ├── app/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── documentation/
├── README.md
└── .gitignore
```

## Notes

- `backend/app/` contains FastAPI application code, routers, services, auth, config, and models
- `backend/tests/` contains backend automated tests
- `frontend/src/` contains React application code
- `frontend/public/` contains static assets
- `documentation/` contains final project documentation for submission

## Ignored Runtime Folders and Artifacts

These should not be committed as part of the final submission state:

- `backend/uploads/`
- `backend/chroma_db/`
- `node_modules/`
- `.pytest_cache/`
- `frontend/dist/`
- temporary files under `test_files/`
- local design-export artifacts such as `Dhiti_figma_export/`
