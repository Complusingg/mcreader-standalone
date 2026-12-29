import fs from 'node:fs';
const file = 'bundles/versioning.json';
const catalog = JSON.parse(fs.readFileSync(file,'utf8'));
catalog.repository.name = "AFO's Extensions";
fs.writeFileSync(file, JSON.stringify(catalog,null,2)+'\n');
