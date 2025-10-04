const module = 'sqlite3'; // Module Name
import { load_config, log } from '../nwa-lib/index.js';
const config = load_config();

log(`${module}: Loaded module: ${module}`);

import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';  
import { v4 as uuidv4 } from 'uuid';

const modConfig = config.modules[module];


const dbPath = path.resolve(modConfig.db_path);

if(config.modules[module].debug.reset_db) { // Remove database file (an reinitialize)
  try {
    fs.unlinkSync(dbPath);
    log(`${module}: INFO: Deleted database file at ${dbPath}`);
  } catch (err) {
    log(`${module}: WARNING: Cannot delete database file at ${dbPath}: ${err}`);
  }
}

let initDb = !fs.existsSync(dbPath);

const db = new Database(dbPath);

if (initDb) {
  log(`${module}: Initializing new database at ${dbPath}`);
  for (const [tableName, columns] of Object.entries(modConfig.schema)) {
    const columnDefs = Object.entries(columns)
      .map(([col, type]) => `${col} ${type}`)
      .join(', ');

    const sql = `CREATE TABLE IF NOT EXISTS ${tableName} (${columnDefs})`;
    db.prepare(sql).run();
    log(`${module}: Created table: ${tableName}`);
  }
} else {
  log(`${module}: Database exists at ${dbPath}`);
}

// Connect to DB and list tables
let sql = `
  SELECT name FROM sqlite_master
  WHERE type='table' AND name NOT LIKE 'sqlite_%'
  ORDER BY name;
`;

let stmt = db.prepare(sql);
let results = stmt.all();

log(`${module}: Database has ${results.length} tables:`);
for (const row of results) {
  log(`${module}:  - ${row.name}`);
}



// ######################### Functions #########################


export {};