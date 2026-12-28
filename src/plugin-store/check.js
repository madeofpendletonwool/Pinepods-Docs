// npm run check-plugins: checks every entry in plugins/, exactly as the build does.

const path = require('path');
const { readEntries, formatError } = require('./validate');

const root = path.resolve(process.argv[2] || path.join(__dirname, '../../plugins'));

readEntries(root).then(({ entries, errors }) => {
  const byFile = new Map();
  for (const error of errors) {
    const folder = error.file.split('/').slice(0, 2).join('/');
    byFile.set(folder, [...(byFile.get(folder) || []), error]);
  }
  for (const entry of entries) {
    if (!byFile.has(`plugins/${entry.id}`)) console.log(`ok      plugins/${entry.id}  (${entry.name} ${entry.version})`);
  }
  for (const [folder, problems] of byFile) {
    console.log(`\nfailed  ${JSON.stringify(folder).slice(1, -1)}`);
    for (const problem of problems) console.log(`  - ${formatError(problem)}`);
  }
  if (errors.length) {
    console.log(`\n${errors.length} ${errors.length === 1 ? 'problem' : 'problems'} to fix. Every field is explained on https://www.pinepods.online/plugins/submit`);
    process.exitCode = 1;
  } else {
    console.log(entries.length ? '\nEverything is fine.' : 'There are no plugins yet.');
  }
});
