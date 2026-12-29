const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const publicDataPath = path.join(root, 'public', 'data', 'providers.public.js');
const indexPath = path.join(root, 'public', 'index.html');
const appPath = path.join(root, 'public', 'app.js');
const functionPath = path.join(root, 'netlify', 'functions', 'request-provider.js');

function read(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function listFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.netlify' || entry.name === 'dist') return [];
    if (entry.isDirectory()) return listFiles(full);
    return [full];
  });
}

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(read(publicDataPath), sandbox);

const providers = sandbox.window.TMP_PROVIDERS;
const filters = sandbox.window.TMP_FILTERS;

if (!Array.isArray(providers) || providers.length < 1) {
  throw new Error(`Expected at least 1 public provider, found ${providers?.length || 0}.`);
}

if (!filters || !Array.isArray(filters.cities) || !Array.isArray(filters.specialties)) {
  throw new Error('Public filters are missing or invalid.');
}

const publicText = [indexPath, appPath, publicDataPath].map(read).join('\n');
for (const filename of listFiles(path.join(root,'public')).filter(file=>/\.(html|js)$/.test(file))) {
  if (/provider-account|provider\.html|member-directory|member-payment|demoFillAction|sampleAuth|Fill demo login|Simulate successful payment|TMP_LOGIN_SECRET|TMP_MFA_KEY|TMP_EMAIL_KEY|TMP_REQUEST_KEY|TMP_DATABASE_URL|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|window\.fetch\s*=/.test(read(filename))) {
    throw Error('Remove preview controls or server configuration from '+filename);
  }
}
for (const file of ['site.js','hub.js','directory.html','assets/brand/texas-care-team.png','assets/fonts/sans.woff2','assets/fonts/serif.woff2']) {
  if (!fs.existsSync(path.join(root,'public',file))) throw Error('Missing '+file);
}
if (/Request\s+Referral/i.test(publicText)) {
  throw new Error('Old CTA wording found. Use Request Provider.');
}

if (/referralEmail/i.test(publicText)) {
  throw new Error('Private routing field name appears in public files.');
}

const allProjectText = listFiles(root)
  .filter((file) => /\.(js|json|html|css|md|txt|toml|csv|example|gitignore)$/i.test(file))
  .map((file) => `${file}\n${read(file)}`)
  .join('\n');

const emailMatches = allProjectText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
const disallowedEmails = emailMatches.filter((email) => !email.toLowerCase().endsWith('@texasmedicalproviders.com'));
if (disallowedEmails.length) {
  throw new Error('Remove private addresses from project files before publishing.');
}

const oldPrivateRoutingPath = path.join(root, 'netlify', 'functions', 'providerRouting.private.js');
if (fs.existsSync(oldPrivateRoutingPath)) {
  throw new Error('Old Netlify function helper file still exists: netlify/functions/providerRouting.private.js. Delete it before deploying.');
}

const functionFiles = fs.readdirSync(path.join(root, 'netlify', 'functions'));
const invalidFunctionNames = functionFiles.filter((name) => !/^[A-Za-z0-9_-]+\.js$/.test(name));
if (invalidFunctionNames.length) {
  throw new Error(`Invalid Netlify function file names: ${invalidFunctionNames.join(', ')}`);
}

if (functionFiles.length!==1 || !read(functionPath).includes('TMP_COPY_EMAIL')) {
  throw new Error('Only the staff callback endpoint should be present.');
}

console.log(`Build check passed: ${providers.length} providers, ${filters.cities.length} cities, ${filters.specialties.length} specialties.`);
