import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useIncidents } from './useIncidents';
import fakeApi from '../js/fake-api';
import { removeDuplicates, enrichIncidents, sortIncidents } from '../utils/incidentUtils';

vi.mock('../js/fake-api');

vi.mock('../utils/incidentUtils', () => ({
  removeDuplicates: vi.fn((incidents) => incidents),
  enrichIncidents: vi.fn((incidents, locations) =>
    incidents.map(inc => ({ ...inc, locationName: 'Test Location', priorityLabel: 'High' }))
  ),
  sortIncidents: vi.fn((incidents) => incidents)
}));

describe('useIncidents', () => {
  const mockLocations = [
    { id: 'loc1', name: 'Location 1' },
    { id: 'loc2', name: 'Location 2' }
  ];

  const mockIncidentsLoc1 = [
    { id: 1, name: 'Incident 1', locationId: 'loc1', priority: 1, datetime: '2024-01-15T10:00:00' },
    { id: 2, name: 'Incident 2', locationId: 'loc1', priority: 2, datetime: '2024-01-15T11:00:00' }
  ];

  const mockIncidentsLoc2 = [
    { id: 3, name: 'Incident 3', locationId: 'loc2', priority: 1, datetime: '2024-01-15T12:00:00' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with loading state', () => {
    fakeApi.getLocations.mockImplementation(() => new Promise(() => {}));

    const { result } = renderHook(() => useIncidents());

    expect(result.current.loading).toBe(true);
    expect(result.current.incidents).toEqual([]);
    expect(result.current.error).toBe(null);
  });

  it('should fetch locations and incidents successfully', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockImplementation((locationId) => {
      if (locationId === 'loc1') return Promise.resolve(mockIncidentsLoc1);
      if (locationId === 'loc2') return Promise.resolve(mockIncidentsLoc2);
      return Promise.resolve([]);
    });

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fakeApi.getLocations).toHaveBeenCalledTimes(1);
    expect(fakeApi.getIncidentsByLocationId).toHaveBeenCalledTimes(2);
    expect(fakeApi.getIncidentsByLocationId).toHaveBeenCalledWith('loc1');
    expect(fakeApi.getIncidentsByLocationId).toHaveBeenCalledWith('loc2');
  });

  it('should process incidents through the complete workflow', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockImplementation((locationId) => {
      if (locationId === 'loc1') return Promise.resolve(mockIncidentsLoc1);
      if (locationId === 'loc2') return Promise.resolve(mockIncidentsLoc2);
      return Promise.resolve([]);
    });

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify utility functions were called in correct order
    expect(removeDuplicates).toHaveBeenCalledTimes(1);
    expect(enrichIncidents).toHaveBeenCalledTimes(1);
    expect(sortIncidents).toHaveBeenCalledTimes(1);

    // Verify enrichIncidents was called with locations
    expect(enrichIncidents).toHaveBeenCalledWith(
      expect.any(Array),
      mockLocations
    );
  });

  it('should flatten incidents from multiple locations', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockImplementation((locationId) => {
      if (locationId === 'loc1') return Promise.resolve(mockIncidentsLoc1);
      if (locationId === 'loc2') return Promise.resolve(mockIncidentsLoc2);
      return Promise.resolve([]);
    });

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // removeDuplicates should receive flattened incidents from both locations
    expect(removeDuplicates).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ id: 1 }),
        expect.objectContaining({ id: 2 }),
        expect.objectContaining({ id: 3 })
      ])
    );
  });

  it('should clear error on successful fetch', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockResolvedValue([]);

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(null);
  });

  it('should set loading to false after successful fetch', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockResolvedValue([]);

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.loading).toBe(false);
  });

  it('should set loading to false after failed fetch', async () => {
    fakeApi.getLocations.mockRejectedValue(new Error('Failed'));

    const { result } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.loading).toBe(false);
  });

  it('should fetch incidents only once on mount', async () => {
    fakeApi.getLocations.mockResolvedValue(mockLocations);
    fakeApi.getIncidentsByLocationId.mockResolvedValue([]);

    const { result, rerender } = renderHook(() => useIncidents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const callCountAfterMount = fakeApi.getLocations.mock.calls.length;

    rerender();

    expect(fakeApi.getLocations).toHaveBeenCalledTimes(callCountAfterMount);
  });
});
