import { D1Database } from '@cloudflare/workers-types';

export interface DatabaseClient {
  prepare(sql: string): D1PreparedStatement;
  exec(sql: string): Promise<void>;
  batch(stmts: D1PreparedStatement[]): Promise<D1Result<any>[]>;
}

export function createDbClient(db: D1Database): DatabaseClient {
  return {
    prepare(sql: string) {
      return db.prepare(sql);
    },
    async exec(sql: string) {
      const statements = sql.split(';').filter(s => s.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          await db.prepare(statement).run();
        }
      }
    },
    async batch(stmts) {
      return db.batch(stmts);
    }
  };
}
