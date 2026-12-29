const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const phoneFields = ['publicPhone', 'phoneHref', 'phoneLabel'];
const allowed = new Set(['name', 'slug', 'primarySpecialty', 'services', 'cities', 'upcomingCities', ...phoneFields, 'additionalPhones', 'website', 'description', 'image', 'imageAlt', 'otherSpecialties', 'featured']);

function validateProviders(providers, projectRoot = root) {
  if (!Array.isArray(providers) || !providers.length) throw new Error('Add at least one provider to source/providers.json.');
  const slugs = new Set();
  const names = new Set();
  for (const provider of providers) {
    if (!provider || typeof provider !== 'object' || Array.isArray(provider)) throw new Error('Each provider must be an object.');
    if (/@|%40/i.test(JSON.stringify(provider))) throw new Error('Remove email addresses from public provider data.');
    if (provider.featured!==undefined && typeof provider.featured!=='boolean') throw new Error('featured must be true or false.');
    const label = provider.name || provider.slug || 'Unnamed provider';
    const fail = message => { throw new Error(`${label}: ${message}`); };
    for (const key of Object.keys(provider)) if (!allowed.has(key)) fail(`Unknown field "${key}". Use public listing fields only.`);
    for (const key of ['name', 'slug', 'primarySpecialty', 'description']) {
      if (typeof provider[key] !== 'string' || !provider[key].trim() || provider[key] !== provider[key].trim()) fail(`Fill in ${key}, without leading or trailing spaces.`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(provider.slug) || provider.slug.length > 160) fail('Use a slug with lowercase letters, numbers, and single hyphens.');
    if (slugs.has(provider.slug)) fail('Duplicate slug. Each provider needs a unique slug.');
    if (names.has(provider.name.toLowerCase())) fail('Duplicate provider name.');
    slugs.add(provider.slug); names.add(provider.name.toLowerCase());
    for (const key of ['cities', 'services', 'otherSpecialties', 'upcomingCities']) {
      const optional = key === 'otherSpecialties' || key === 'upcomingCities';
      if (optional && provider[key] === undefined) continue;
      if (!Array.isArray(provider[key]) || (!optional && !provider[key].length)) fail(`${key} must be a list of nonempty text values.`);
      const seen = new Set();
      for (const value of provider[key]) {
        if (typeof value !== 'string' || !value.trim() || value !== value.trim()) fail(`Invalid ${key} entry.`);
        if (seen.has(value.toLowerCase())) fail(`Duplicate ${key} entry: ${value}.`);
        if (key === 'upcomingCities' && provider.cities.some(city => city.toLowerCase() === value.toLowerCase())) fail('An upcoming city cannot also be an active location.');
        seen.add(value.toLowerCase());
      }
    }
    for (const key of ['website', 'image', 'imageAlt']) if (provider[key] !== undefined && typeof provider[key] !== 'string') fail(`${key} must be text.`);
    if (provider.additionalPhones !== undefined && !Array.isArray(provider.additionalPhones)) fail('additionalPhones must be a list.');
    for (const contact of [provider, ...(provider.additionalPhones || [])]) {
      if (!contact || typeof contact !== 'object' || (contact !== provider && Object.keys(contact).some(k => !phoneFields.includes(k)))) fail('Use only public phone fields for additional contacts.');
      for (const key of phoneFields) if (contact[key] !== undefined && typeof contact[key] !== 'string') fail(`${key} must be text.`);
      if (Boolean(contact.publicPhone?.trim()) !== Boolean(contact.phoneHref)) fail('Fill in both publicPhone and phoneHref, or leave both blank.');
      if (contact.phoneHref && !/^\+[1-9]\d{7,14}$/.test(contact.phoneHref)) fail('phoneHref must be an international phone number, such as +12105550100.');
      if ((contact.phoneLabel !== undefined || provider.additionalPhones?.length) && (!contact.phoneLabel?.trim() || !contact.phoneHref)) fail('Give each contact a phoneLabel and a complete phone number.');
    }
    if (provider.website) {
      let url;
      try { url = new URL(provider.website); } catch { fail('Website must be a complete https:// URL.'); }
      if (url.protocol !== 'https:' || url.username || url.password) fail('Website must use HTTPS without embedded credentials.');
    }
    if (provider.image) {
      if (!/^assets\/providers\/[a-z0-9-]+\.(png|jpe?g|webp)$/i.test(provider.image)) fail('Banner must be an image in assets/providers/.');
      if (!fs.existsSync(path.join(projectRoot, 'public', provider.image))) fail(`Banner file is missing: ${provider.image}.`);
      if (!provider.imageAlt?.trim()) fail('Add imageAlt to describe the provider banner.');
    }
  }
  return providers;
}

function buildProviders(projectRoot = root) {
  const providers = validateProviders(JSON.parse(fs.readFileSync(path.join(projectRoot, 'source/providers.json'), 'utf8')), projectRoot);
  const publicProviders = providers.map(({ image, imageAlt, otherSpecialties, ...provider }) => provider);
  const unique = field => [...new Set(providers.flatMap(provider => provider[field]))].sort((a, b) => a.localeCompare(b, 'en'));
  const filters = { cities: unique('cities'), specialties: [...new Set(providers.map(provider => provider.primarySpecialty))].sort(), services: unique('services') };
  const profiles = Object.fromEntries(providers.map(provider => [provider.slug, {
    ...(provider.image ? { image: provider.image, imageAlt: provider.imageAlt } : {}),
    ...(provider.otherSpecialties ? { otherSpecialties: provider.otherSpecialties } : {})
  }]));
  const data = path.join(projectRoot, 'public/data');
  fs.writeFileSync(path.join(data, 'providers.public.js'), '// Generated from source/providers.json. Do not edit directly.\nwindow.TMP_PROVIDERS = ' + JSON.stringify(publicProviders, null, 2) + ';\nwindow.TMP_FILTERS = ' + JSON.stringify(filters, null, 2) + ';\n');
  fs.writeFileSync(path.join(data, 'provider-profiles.js'), '// Generated from source/providers.json. Do not edit directly.\nwindow.TMP_PROFILES = ' + JSON.stringify(profiles, null, 2) + ';\n');
  console.log(`Generated ${providers.length} providers, profiles, and search filters.`);
}

if (require.main === module) buildProviders();
module.exports = { validateProviders, buildProviders };
