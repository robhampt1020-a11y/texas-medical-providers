# Texas Medical Providers

TMP staff manage listings, payments, featured providers and law firm callbacks. The public site has two pages and a single callback function. There are no provider accounts, self-service checkout or inbox endpoints in this version.

- Edit listings in [source/providers.json](source/providers.json) using the [staff guide](docs/PROVIDER-MANAGEMENT.md).
- Run **npm run preview** to create a self-contained, offline preview in **dist/TMP-Directory-Preview.html**. It never sends a callback.
- Run **npm run check** and **npm test** before deployment. See the [release notes](docs/DEPLOYMENT.md).
- Provider accounts and online membership payments remain on hold. The archived project and backlog are stored separately.
