#!/usr/bin/env node
// Validates projects.json (and optionally other JSON files).
// Run: node validate.js

const fs = require('fs');
const path = require('path');

const FILES = {
  'data/notes.json': {
    type: 'object',
    required: ['sources', 'highlighted'],
    optional: ['perPage'],
    unique: null,
    urlFields: [],
  },
  'data/about.json': {
    type: 'object',
    required: ['paragraphs'],
    optional: [],
    unique: null,
    urlFields: [],
  },
  'data/skills.json': {
    type: 'array',
    required: [],
    optional: [],
    unique: null,
    urlFields: [],
  },
  'data/projects.json': {
    type: 'array',
    required: ['title', 'stack', 'details'],
    optional: ['links'],
    unique: 'title',
    urlFields: ['links.github'],
    arrayFields: ['details'],
  },
  'data/uni-projects.json': {
    type: 'array',
    required: ['title', 'stack', 'summary', 'url'],
    optional: [],
    unique: 'title',
    urlFields: ['url'],
  },
  'data/research.json': {
    type: 'object',
    required: ['papers', 'theses'],
    optional: [],
    unique: null,
    urlFields: ['papers[].url', 'theses[].url'],
  },
  'data/courses.json': {
    type: 'object',
    required: ['specializations', 'shortCourses'],
    optional: [],
    unique: null,
    urlFields: ['specializations[].url', 'shortCourses[].url'],
  },
};

let errors = 0;

function err(file, msg) {
  errors++;
  console.error(`✗ ${file}: ${msg}`);
}
function ok(file, msg) {
  console.log(`✓ ${file}: ${msg}`);
}

function checkUrl(file, label, value) {
  if (typeof value !== 'string') {
    err(file, `${label} is not a string`);
    return;
  }
  if (!/^https?:\/\//i.test(value)) {
    err(file, `${label} does not start with http(s):// — got "${value}"`);
  }
}

function walkUrlField(obj, fieldPath, file) {
  // Supports "links.github" and "papers[].url"
  const parts = fieldPath.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    let key = parts[i];
    let isArray = false;
    if (key.endsWith('[]')) {
      key = key.slice(0, -2);
      isArray = true;
    }
    if (cur == null) return;
    if (isArray) {
      if (!Array.isArray(cur[key])) {
        err(file, `${fieldPath}: ${key} is not an array`);
        return;
      }
      for (let j = 0; j < cur[key].length; j++) {
        const rest = parts.slice(i + 1).join('.');
        if (rest) {
          walkUrlField(cur[key][j], rest, file);
        } else {
          checkUrl(file, `${fieldPath}[${j}]`, cur[key][j]);
        }
      }
      return;
    }
    cur = cur[key];
  }
  if (cur !== undefined) {
    checkUrl(file, fieldPath, cur);
  }
}

function validateFile(file, schema) {
  const fullPath = path.join(__dirname, file);
  if (!fs.existsSync(fullPath)) {
    console.warn(`⚠ ${file}: not found, skipping`);
    return;
  }

  let raw, data;
  try {
    raw = fs.readFileSync(fullPath, 'utf8');
    data = JSON.parse(raw);
  } catch (e) {
    err(file, `JSON parse error — ${e.message}`);
    return;
  }

  const isArray = schema.type === 'array';
  const items = isArray ? data : Object.values(data).flat();

  if (isArray && !Array.isArray(data)) {
    err(file, 'expected top-level array');
    return;
  }
  if (!isArray && (typeof data !== 'object' || Array.isArray(data))) {
    err(file, 'expected top-level object');
    return;
  }

  // Required top-level keys (object case)
  if (!isArray) {
    for (const key of schema.required) {
      if (!(key in data)) err(file, `missing top-level key "${key}"`);
    }
  }

  // Per-item checks (array case, or each array inside object)
  const itemSchemas = isArray
    ? [{ list: data, label: 'item' }]
    : Object.entries(data).map(([k, v]) => ({ list: v, label: k + '[]' }));

  for (const { list, label } of itemSchemas) {
    if (!Array.isArray(list)) continue;

    const seen = new Set();
    list.forEach((item, i) => {
      // array-mode required fields
      if (isArray) {
        for (const f of schema.required) {
          if (!(f in item) || item[f] === '') {
            err(file, `item [${i}] missing required field "${f}"`);
          }
        }
      }

      // uniqueness
      if (schema.unique && item[schema.unique]) {
        const v = item[schema.unique];
        if (seen.has(v)) err(file, `duplicate ${schema.unique}: "${v}"`);
        seen.add(v);
      }

      // url shape — only for array-mode top-level fields
      if (isArray && schema.urlFields) {
        for (const f of schema.urlFields) {
          const parts = f.split('.');
          let cur = item;
          for (const p of parts) {
            cur = cur?.[p];
            if (cur === undefined) break;
          }
          if (cur !== undefined) checkUrl(file, `item [${i}] ${f}`, cur);
        }
      }
    });
  }

  // Object-mode url fields (e.g. papers[].url)
  if (!isArray && schema.urlFields) {
    for (const f of schema.urlFields) {
      walkUrlField(data, f, file);
    }
  }

  if (errors === 0) ok(file, 'valid');
}

console.log('Validating JSON files…\n');
for (const [file, schema] of Object.entries(FILES)) {
  validateFile(file, schema);
}

console.log('');
if (errors > 0) {
  console.error(`✗ ${errors} error(s) found. Fix before committing.`);
  process.exit(1);
} else {
  console.log('✓ All files valid.');
}