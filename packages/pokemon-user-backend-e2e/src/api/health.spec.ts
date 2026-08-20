import axios from 'axios';

describe('GET /api/health', () => {
  it('reports ok with database up', async () => {
    const res = await axios.get(`/api/health`);

    expect(res.status).toBe(200);
    expect(res.data).toMatchObject({
      status: 'ok', info: {
        database: { status: 'up' }
      }
    });
  });
});
