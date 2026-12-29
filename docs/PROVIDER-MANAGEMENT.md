# Adding or updating a provider

TMP staff handle new listings, edits and membership payments manually.

Edit **source/providers.json**. This is the only provider information file you maintain. You can edit it on GitHub with the pencil button, or ask Codex to make the change. Changes still go through the usual GitHub and Netlify publication process.

Each object is one provider. Copy an existing object, add a comma between entries, then change its values. Keep the surrounding square brackets. Use double quotes around text. Cities and services are lists; primarySpecialty is one specialty.

```json
{
  "name": "Example Care",
  "slug": "example-care",
  "primarySpecialty": "Orthopedics",
  "services": ["MD Consults", "Pain Management"],
  "cities": ["Austin"],
  "publicPhone": "",
  "phoneHref": "",
  "website": "https://example.com",
  "description": "A short factual description of the provider and its services.",
  "image": "assets/providers/example-care.png",
  "imageAlt": "Example Care branded banner"
}
```

1. Choose a unique slug using lowercase letters and hyphens. Keep existing slugs unchanged so saved links and callback requests keep working.
2. Fill in confirmed provider information. Reuse existing service names such as `MD Consults` and `Pain Management` for consistent filters.
3. Upload a banner to **public/assets/providers/** and put its relative path in `image`. Use the existing 3:1 banner proportions. If a banner is not ready, omit both `image` and `imageAlt`. The listing will use the practice initials.
4. For a public phone number, fill in both `publicPhone` (displayed number) and `phoneHref` (international format, such as `+12105550100`). Both may be blank. Website may also be blank. Add a short `phoneLabel` for scheduling or similar roles. If a practice publishes more than one number, `additionalPhones` can list objects with `phoneLabel`, `publicPhone` and `phoneHref`. Use `upcomingCities` for planned locations. These show on the profile and stay out of location searches until moved into `cities`.
5. Optional `otherSpecialties` is a list of additional confirmed specialties for the profile. The homepage displays only `primarySpecialty`.
6. Confirm the listing and payment manually. Set **featured** to false to exclude a practice from the homepage rotation while keeping it searchable. Omit the field or set it to true to include it.
7. Run `npm run check` locally, or allow the Netlify build to validate the update. Invalid data stops publication and the previous deployed version stays live.
8. Check the new provider in the directory, search filters, homepage rotation, and request form after publication.

The build generates **public/data/providers.public.js** and **public/data/provider-profiles.js**. The homepage cycles through included practices with a different starting position each day. If all practices are excluded, the featured section is hidden.

## Callback workflow

The TMP team receives the selected practice, law firm, contact person, callback number and optional work email. A general callback asks for help finding a provider. Call the firm to confirm its needs and coordinate the next step. No details are automatically sent to a practice. Keep patient information out of this form.

See [server settings](ENVIRONMENT_VARIABLES.md) for the single TMP destination.

## Updating and removing

Edit an existing object's values to update it. Keep its slug stable. To remove a listing, remove that object and update any homepage stories in `public/data/updates.js` that link to it.

## Troubleshooting

The build names the provider and field needing attention. It rejects duplicate names/slugs, missing descriptions or main specialties, empty city/service lists, invalid phone/website formats, missing banner files, unknown fields, and private email addresses. Correct the source and rebuild. You do not need to maintain filter counts or provider counts manually.
