import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {D1Store} from './store.js';

// Render's free instances have an ephemeral filesystem. This adapter is for
// a single-instance college demonstration, not permanent customer records.
export class SQLiteStore extends D1Store {
  constructor(filename) {
    mkdirSync(dirname(filename),{recursive:true,mode:0o700});
    const sql=new DatabaseSync(filename);
    sql.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, body TEXT NOT NULL);');
    const binding={prepare(query){
      let bindings=[];
      return {
        bind(...args){bindings=args;return this},
        async first(){return sql.prepare(query).get(...bindings)},
        async run(){return {meta:{changes:Number(sql.prepare(query).run(...bindings).changes)}}}
      };
    }};
    super(binding);
    this.sql=sql;
  }
  close(){this.sql.close()}
}
