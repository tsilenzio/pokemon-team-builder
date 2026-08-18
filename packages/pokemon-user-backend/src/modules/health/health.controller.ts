import { EntityManager } from '@mikro-orm/postgresql';
import { Controller, Get, Inject, Logger } from '@nestjs/common';
import { HealthCheckService, HealthCheck, HealthIndicatorService } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private health: HealthCheckService,
    private indicator: HealthIndicatorService,
    @Inject(EntityManager)
    private em: EntityManager,
  ) { }

  // MikroORM's API that Terminus's MikroOrmHealthIndicator uses reports the database down
  // until something else connects first, which ironically is the health check's own job.
  @Get()
  @HealthCheck()
  async check() {
    const indicator = this.indicator.check('database');
    return this.health.check([
      async () => {
        try {
          await this.em.getConnection().execute('SELECT 1');
          return indicator.up();
        } catch (err) {
          this.logger.error('database is not available, query probe failed', err);
          return indicator.down('database is not available');
        }
      }
    ]);
  }
}
