// Local preview. The simulated form is kept outside the public deploy.
const fs=require('node:fs');
const path=require('node:path');
const load=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const asset=file=>'data:'+(file.endsWith('.woff2')?'font/woff2':'image/png')+';base64,'+fs.readFileSync(path.join(__dirname,'../public',file)).toString('base64');
const publicFile=file=>load('public/'+file);
const embed=text=>text.replace(/assets\/(?:brand|fonts|providers)\/[a-z0-9-]+\.(?:png|woff2)/g,asset);
const pages={};
for(const name of ['index','directory']){
  const [,cls,html]=publicFile(name+'.html').match(/<body class="([^"]+)">([\s\S]*?)<script/);
  pages[name]={cls,html:embed(html)};
}
const directory=publicFile('app.js')
  .replace('new URLSearchParams(location.search)','new URLSearchParams(demoQuery)')
  .replace("location.pathname+(filters.size?'?'+filters:'')","'#directory'+(filters.size?'?'+filters:'')");
const output=path.resolve(process.argv[2]||'dist/TMP-Directory-Preview.html');
const source=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>Texas Medical Providers · Interactive preview</title>
<style>${embed(publicFile('styles.css'))}\n${load('scripts/preview.css')}</style>
</head>
<body><div id="demoBar"><b>Interactive preview</b><span>Sample data only · No requests sent</span></div>
<div id="demoPage"></div>
<script>
${publicFile('data/providers.public.js')}
${embed(publicFile('data/provider-profiles.js'))}
${publicFile('data/updates.js')}
const pages=${JSON.stringify(pages).replaceAll('</','<\\/')};
${load('scripts/preview.js')}
${publicFile('site.js')}
if (demoPage==='directory') {
${directory}
} else {
${publicFile('hub.js')}
}
</script></body></html>`;
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,source);
console.log('Built '+output);
