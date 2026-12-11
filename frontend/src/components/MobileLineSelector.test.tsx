import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../services/api';
import { fetchAllMachineCentres } from './MobileLineSelector';

vi.mock('../services/api', () => ({
  API_BASE_URL: 'http://localhost:3002',
  apiFetch: vi.fn(),
}));

const mockedApiFetch = vi.mocked(apiFetch);

const jsonResponse = (body: object): Response =>
  ({
    ok: true,
    status: 200,
    json: async () => body,
  }) as Response;

const machine = (machine_id: string) => ({
  id: 1,
  machine_id,
  name: machine_id,
  machine_name: machine_id,
  work_centre_name: 'Line 5 - Sulthana',
});

describe('fetchAllMachineCentres', () => {
  afterEach(() => vi.resetAllMocks());

  it('loads machines from every API page', async () => {
    mockedApiFetch
      .mockResolvedValueOnce(jsonResponse({
        success: true,
        data: [machine('L1')],
        pagination: { totalPages: 2 },
      }))
      .mockResolvedValueOnce(jsonResponse({
        success: true,
        data: [machine('L2')],
        pagination: { totalPages: 2 },
      }));

    const machines = await fetchAllMachineCentres();

    expect(machines.map(({ machine_id }) => machine_id)).toEqual(['L1', 'L2']);
    expect(mockedApiFetch).toHaveBeenNthCalledWith(
      1,
      'http://localhost:3002/api/masters/machine_centres?page=1&limit=100'
    );
    expect(mockedApiFetch).toHaveBeenNthCalledWith(
      2,
      'http://localhost:3002/api/masters/machine_centres?page=2&limit=100'
    );
  });
});
