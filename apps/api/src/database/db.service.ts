import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DbService.name);
  private pool: Pool | null = null;
  private connected = false;

  async onModuleInit() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      this.logger.warn('DATABASE_URL not set — running with in-memory demo store');
      return;
    }
    try {
      this.pool = new Pool({
        connectionString: url,
        connectionTimeoutMillis: 2500,
      });
      await this.pool.query('SELECT 1');
      this.connected = true;
      this.logger.log('Connected to PostgreSQL database');
    } catch (err) {
      this.logger.warn(
        `PostgreSQL unavailable (${(err as Error).message}) — falling back to in-memory demo store`,
      );
      await this.pool?.end().catch(() => undefined);
      this.pool = null;
      this.connected = false;
    }
  }

  async onModuleDestroy() {
    await this.pool?.end().catch(() => undefined);
  }

  isConnected(): boolean {
    return this.connected;
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T> | null> {
    if (!this.pool || !this.connected) return null;
    return this.pool.query<T>(text, params);
  }
}

