// Pone el número de versión del juego. Lo usan los workflows de GitHub Actions; sin dependencias.
//
//   node scripts/version.mjs preview <rama> <contador>     1.0.0 -> 1.0.0-mundo4.57 (sin commit)
//   node scripts/version.mjs publicar <tipo> <etiqueta>    número nuevo y su apartado en el CHANGELOG
//   node scripts/version.mjs notas <número>                escribe en pantalla las novedades de esa versión
//   node scripts/version.mjs registrar <CHANGELOG> <número>  copia a esta rama una versión ya publicada
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const PENDING = '## Próxima versión';
const NUMBER = /^(\d+)\.(\d+)\.(\d+)$/;

/** Versión siguiente a `current` según la parte que sube: `mayor`, `minor` o `patch`. */
export function nextVersion(current, type) {
  const parts = NUMBER.exec(current);
  if (!parts) throw new Error(`«${current}» no es un número de versión como 1.0.0.`);
  const [major, minor, patch] = parts.slice(1).map(Number);
  if (type === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (type === 'minor') return `${major}.${minor + 1}.0`;
  if (type === 'mayor') return `${major + 1}.0.0`;
  throw new Error(`Tipo de versión desconocido: «${type}».`);
}

/** Versión de una preview: la de la rama, su nombre y el contador del workflow. */
export function previewVersion(current, branch, run) {
  if (!NUMBER.test(current)) throw new Error(`«${current}» no es un número de versión como 1.0.0.`);
  if (!/^[0-9A-Za-z-]+$/.test(branch)) throw new Error(`La rama «${branch}» no sirve para una versión.`);
  if (!/^[1-9]\d*$/.test(run)) throw new Error(`El contador «${run}» no es un número.`);
  return `${current}-${branch}.${run}`;
}

/** Parte el texto en lo anterior al apartado, su título, su contenido y lo que sigue. */
function split(changelog, isTitle) {
  const lines = changelog.split('\n');
  const start = lines.findIndex(isTitle);
  if (start < 0) return null;
  const length = lines.slice(start + 1).findIndex((line) => line.startsWith('## '));
  const end = length < 0 ? lines.length : start + 1 + length;
  return {
    before: lines.slice(0, start).join('\n'),
    title: lines[start],
    body: lines.slice(start + 1, end).join('\n').trim(),
    after: lines.slice(end).join('\n'),
  };
}

const pendingSection = (changelog) => {
  const section = split(changelog, (line) => line.trim() === PENDING);
  if (!section) throw new Error(`Falta el apartado «${PENDING}» en el CHANGELOG.`);
  return section;
};

/** Quita los títulos `###` que se han quedado sin nada debajo y las líneas en blanco repetidas. */
function tidy(body) {
  const lines = body.split('\n');
  const kept = lines.filter((line, i) => {
    if (!line.startsWith('### ')) return true;
    const next = lines.slice(i + 1).find((other) => other.trim() !== '');
    return next !== undefined && !next.startsWith('### ');
  });
  return kept.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const join = (...blocks) => blocks.map((b) => b.trim()).filter(Boolean).join('\n\n') + '\n';

/** Pasa las novedades pendientes a un apartado con número y fecha, y deja vacío el de pendientes. */
export function closeChangelog(changelog, version, date) {
  const { before, body, after } = pendingSection(changelog);
  if (!tidy(body)) throw new Error(`El apartado «${PENDING}» está vacío: apunta qué trae la versión.`);
  return join(before, PENDING, `## ${version} (${date})`, body, after);
}

const versionSection = (changelog, version) => {
  const section = split(changelog, (line) => line.startsWith(`## ${version} (`));
  if (!section) throw new Error(`El CHANGELOG no tiene la versión ${version}.`);
  return section;
};

/** Novedades de una versión, sin su título. */
export const notesOf = (changelog, version) => versionSection(changelog, version).body;

/**
 * Lleva una versión publicada al CHANGELOG de otra rama. Lo que se apuntó en ella después de
 * preparar la versión sigue pendiente. Repetirlo no cambia nada.
 */
export function recordRelease(changelog, released, version) {
  if (split(changelog, (line) => line.startsWith(`## ${version} (`))) return changelog;
  const { title, body } = versionSection(released, version);
  const done = new Set(body.split('\n').filter((l) => l.trim() && !l.startsWith('### ')));
  const pending = pendingSection(changelog);
  const rest = tidy(pending.body.split('\n').filter((line) => !done.has(line)).join('\n'));
  return join(pending.before, PENDING, rest, title, body, pending.after);
}

/** Cambia el número en `package.json` y `package-lock.json`, sin tocar lo demás. */
function writeVersion(version) {
  for (const file of ['package.json', 'package-lock.json']) {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    data.version = version;
    if (data.packages?.['']) data.packages[''].version = version;
    writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
}

function main([command, ...args]) {
  const current = JSON.parse(readFileSync('package.json', 'utf8')).version;
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  if (command === 'preview') {
    const version = previewVersion(current, args[0] ?? '', args[1] ?? '');
    writeVersion(version);
    console.log(version);
  } else if (command === 'publicar') {
    const [type, tag] = args;
    // Si no coinciden, main no trae todavía el commit que registró la última versión.
    if (tag !== `v${current}`) {
      throw new Error(`package.json dice ${current} y la última etiqueta es ${tag}: fusiona dev en main antes de publicar.`);
    }
    const version = nextVersion(current, type);
    const date = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date());
    writeFileSync('CHANGELOG.md', closeChangelog(changelog, version, date));
    writeVersion(version);
    console.log(version);
  } else if (command === 'notas') {
    console.log(notesOf(changelog, args[0]));
  } else if (command === 'registrar') {
    const [file, version] = args;
    writeFileSync('CHANGELOG.md', recordRelease(changelog, readFileSync(file, 'utf8'), version));
    writeVersion(version);
  } else {
    throw new Error('Uso: version.mjs preview | publicar | notas | registrar');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
