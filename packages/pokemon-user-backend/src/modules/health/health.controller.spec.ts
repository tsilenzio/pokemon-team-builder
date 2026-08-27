import { EntityManager } from '@mikro-orm/postgresql';
import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HealthController } from './health.controller';

describe('HealthController', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reports the database down when the query probe fails', async () => {
    const logged = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const execute = vi
      .fn()
      .mockRejectedValue(new Error('connection refused for user@db:4321'));
    const em = {
      getConnection: () => ({ execute }),
    } as unknown as EntityManager;

    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [HealthController],
      providers: [{ provide: EntityManager, useValue: em }],
    }).compile();

    const error = await moduleRef
      .get(HealthController)
      .check()
      .catch((thrown) => thrown);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect(error.getResponse()).toMatchObject({
      status: 'error',
      error: { database: { status: 'down', message: 'database is not available' } },
    });
    expect(logged).toHaveBeenCalled();
    expect(JSON.stringify(error.getResponse())).not.toContain('user@db:4321');
  });
});
