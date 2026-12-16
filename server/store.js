/* ============ Durable file-backed stores for the API service ============
 * Small, dependency-free persistence: atomic JSON documents for state that
 * is read often, append-only JSONL for ledgers that must never lose a row.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function atomicWriteSync(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

/* JSON document with an in-memory copy; save() writes atomically. */
class JsonFile {
  constructor(file, fallback) {
    this.file = file;
    this.fallback = fallback;
    this.data = this.load();
  }

  load() {
    try {
      const parsed = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (error) {
      if (error && error.code !== 'ENOENT') {
        // Corrupt file: keep the backup so data is inspectable, start fresh.
        try { fs.renameSync(this.file, `${this.file}.corrupt-${Date.now()}`); } catch (e) { /* best effort */ }
      }
    }
    return JSON.parse(JSON.stringify(this.fallback));
  }

  save() {
    atomicWriteSync(this.file, `${JSON.stringify(this.data, null, 2)}\n`);
  }
}

/* Append-only JSON Lines log. */
class JsonlFile {
  constructor(file) {
    this.file = file;
  }

  append(record) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.appendFileSync(this.file, `${JSON.stringify(record)}\n`);
  }

  /* Reads up to `limit` most-recent records (file tail). */
  readTail(limit = 5000) {
    try {
      const text = fs.readFileSync(this.file, 'utf8');
      const lines = text.split('\n').filter(Boolean);
      const out = [];
      for (const line of lines.slice(-limit)) {
        try { out.push(JSON.parse(line)); } catch (e) { /* skip torn line */ }
      }
      return out;
    } catch (error) {
      if (error && error.code === 'ENOENT') return [];
      throw error;
    }
  }
}

module.exports = { atomicWriteSync, JsonFile, JsonlFile };
