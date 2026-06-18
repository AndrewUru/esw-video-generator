# Maintenance

This folder keeps the recurring quality work for the app.

## Local weekly run

```bash
npm run maintenance:weekly
```

It creates a dated report inside `.maintenance/reports/` with:

- lint result
- production build result
- dependency freshness snapshot
- npm security audit snapshot
- UI/UX browser audit with screenshots

## UI/UX audit only

```bash
npm run audit:ui
```

The UI audit starts the dev server if needed, opens a temporary headless Chrome
profile, checks desktop and mobile layouts, verifies that WebGL canvas content is
not blank, captures screenshots, and writes a Markdown report.

## Automation options

- Local: install a Windows weekly task once:

```powershell
.\scripts\setup-weekly-maintenance.ps1 -Day Monday -Time 09:00
```

Remove it with:

```powershell
.\scripts\remove-weekly-maintenance-task.ps1
```

- GitHub: push this repo to GitHub and enable Actions. The workflow in
  `.github/workflows/weekly-maintenance.yml` runs weekly and uploads reports.
- Dependencies: Dependabot is configured in `.github/dependabot.yml`.
