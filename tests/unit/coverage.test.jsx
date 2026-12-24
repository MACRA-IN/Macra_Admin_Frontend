// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { buildZones, describeChange, formatRadius, metersToKmInput, parseRadiusKm, zoneColor, ZONE_COLORS } from '../../src/utils/coverage';

describe('coverage helpers', () => {
  it('splits a radius into 1 km zones with a partial last ring', () => {
    expect(buildZones(2500)).toEqual([
      { zone: 1, innerMeters: 0, outerMeters: 1000 },
      { zone: 2, innerMeters: 1000, outerMeters: 2000 },
      { zone: 3, innerMeters: 2000, outerMeters: 2500 },
    ]);
    expect(buildZones(1000)).toHaveLength(1);
    expect(buildZones(0)).toEqual([]);
  });

  it('gives every zone its own colour', () => {
    const colours = [1, 2, 3, 4, 5].map(zoneColor);
    expect(new Set(colours).size).toBe(5);
    expect(zoneColor(ZONE_COLORS.length + 1)).toBe(ZONE_COLORS[0]);
  });

  it('parses kilometre input and enforces the limits', () => {
    const limits = { minRadiusMeters: 500, maxRadiusMeters: 15000 };
    expect(parseRadiusKm('2.5', limits)).toEqual({ meters: 2500 });
    expect(parseRadiusKm('2,25', limits)).toEqual({ meters: 2250 });
    expect(parseRadiusKm('0.2', limits).error).toMatch(/between 500 m and 15 km/i);
    expect(parseRadiusKm('16', limits).error).toMatch(/between/i);
    expect(parseRadiusKm('abc', limits).error).toMatch(/number/i);
    expect(parseRadiusKm('', limits).error).toMatch(/enter/i);
  });

  it('formats road distances for people', () => {
    expect(formatRadius(2000)).toBe('2 km');
    expect(formatRadius(2500)).toBe('2.5 km');
    expect(formatRadius(800)).toBe('800 m');
    expect(metersToKmInput(2250)).toBe('2.25');
    expect(describeChange('Ameerpet', 2000, 3000, true)).toMatch(/two-wheeler road delivery distance.*from 2 km to 3 km.*not affected/i);
  });
});

// ---- page ----
const getCoverage = vi.fn();
const updateCoverage = vi.fn();
const checkCoverageRoute = vi.fn();
const getCoverageIsochrone = vi.fn();
const addToast = vi.fn();
let backendRole = 'SUPER_ADMIN';

vi.mock('expo-router', () => ({ useRouter: () => ({ back: vi.fn() }) }));
vi.mock('../../src/services', () => ({
  kitchensService: {
    getCoverage: (...a) => getCoverage(...a),
    updateCoverage: (...a) => updateCoverage(...a),
    checkCoverageRoute: (...a) => checkCoverageRoute(...a),
    getCoverageIsochrone: (...a) => getCoverageIsochrone(...a),
  },
}));
vi.mock('../../src/auth/AuthContext', () => ({ useAuth: () => ({ user: { backendRole } }) }));
vi.mock('../../src/realtime/realtimeClient', () => ({ realtimeClient: { subscribe: () => () => {} } }));
vi.mock('../../src/components/common/Toast', () => ({ useToast: () => ({ addToast }) }));

const { default: Page } = await import('../../app/(admin)/expansion/serviceability.jsx');

const kitchen = (over = {}) => ({
  kitchenId: 'DS000002',
  name: 'Ameerpet Kitchen',
  address: 'Ameerpet, Hyderabad',
  center: { latitude: 17.4375, longitude: 78.4483 },
  configured: true,
  enabled: true,
  radiusMeters: 2000,
  maxDeliveryRoadDistanceMeters: 2000,
  coverageMode: 'ROAD_DISTANCE',
  routingTravelMode: 'TWO_WHEELER',
  zoneIntervalMeters: 1000,
  version: 3,
  updatedAt: '2026-12-10T10:00:00.000Z',
  updatedBy: 'Ops Admin',
  isActive: true,
  orderingStatus: 'OPEN',
  hasServiceZone: true,
  ...over,
});

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Page />
    </QueryClientProvider>
  );
}

describe('Delivery coverage page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    backendRole = 'SUPER_ADMIN';
    getCoverage.mockResolvedValue({ data: { limits: { minRadiusMeters: 500, maxRadiusMeters: 15000 }, kitchens: [kitchen()] } });
    updateCoverage.mockResolvedValue({ data: kitchen({ radiusMeters: 3000, maxDeliveryRoadDistanceMeters: 3000, version: 4 }) });
    checkCoverageRoute.mockResolvedValue({
      data: {
        kitchenId: 'DS000002',
        customerLocation: { latitude: 17.4436, longitude: 78.4452, address: 'SR Nagar, Hyderabad' },
        roadDistanceMeters: 1800,
        durationSeconds: 360,
        maxDeliveryRoadDistanceMeters: 2000,
        eligible: true,
        reason: 'ELIGIBLE',
        polylinePoints: [],
      },
    });
    getCoverageIsochrone.mockResolvedValue({
      data: {
        kitchenId: 'DS000002',
        source: 'VALHALLA_OSM',
        attribution: '© OpenStreetMap contributors',
        geojson: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { contour: 2 },
              geometry: {
                type: 'Polygon',
                coordinates: [[[78.44, 17.43], [78.46, 17.43], [78.46, 17.45], [78.44, 17.45], [78.44, 17.43]]],
              },
            },
          ],
        },
      },
    });
  });
  afterEach(cleanup);

  it('shows road-based coverage heading, kitchen details, and OSM polygon attribution', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Delivery coverage' })).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Ameerpet Kitchen' })).toBeTruthy();
    expect(screen.getByText(/Ops Admin/)).toBeTruthy();
    expect(screen.getByText(/Road distance/)).toBeTruthy();
    expect(await screen.findByText(/OpenStreetMap contributors via Valhalla/i)).toBeTruthy();
  });

  it('saves a preset only after confirmation, with maxDeliveryRoadDistanceMeters and expectedVersion', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Ameerpet Kitchen' });
    const save = screen.getByRole('button', { name: 'Save changes' });
    expect(save.disabled).toBe(true); // nothing changed yet
    fireEvent.click(screen.getByRole('button', { name: '3 km' }));
    fireEvent.click(save);
    expect(updateCoverage).not.toHaveBeenCalled();
    expect(screen.getByText(/from 2 km to 3 km/)).toBeTruthy();
    const confirmButtons = screen.getAllByRole('button', { name: 'Save changes' });
    await act(async () => fireEvent.click(confirmButtons[confirmButtons.length - 1]));
    await waitFor(() =>
      expect(updateCoverage).toHaveBeenCalledWith('DS000002', {
        maxDeliveryRoadDistanceMeters: 3000,
        radiusMeters: 3000,
        travelMode: 'TWO_WHEELER',
        enabled: true,
        expectedVersion: 3,
        reason: undefined,
      })
    );
  });

  it('checks an address route and renders Eligible result', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Ameerpet Kitchen' });
    fireEvent.change(screen.getByLabelText('Test an address'), { target: { value: 'SR Nagar, Hyderabad' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Check route' })));
    await waitFor(() =>
      expect(checkCoverageRoute).toHaveBeenCalledWith('DS000002', {
        address: 'SR Nagar, Hyderabad',
        limitMetersOverride: 2000,
      })
    );
    expect(await screen.findByText('Eligible')).toBeTruthy();
    expect(screen.getByText(/1,800 m/)).toBeTruthy();
  });

  it('blocks out-of-range road distance values', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Ameerpet Kitchen' });
    fireEvent.change(screen.getByLabelText('Maximum road distance'), { target: { value: '40' } });
    expect(screen.getByText(/Choose between 500 m and 15 km/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save changes' }).disabled).toBe(true);
  });

  it('explains a version conflict', async () => {
    updateCoverage.mockRejectedValue({ code: 'COVERAGE_VERSION_CONFLICT', message: 'conflict' });
    renderPage();
    await screen.findByRole('heading', { name: 'Ameerpet Kitchen' });
    fireEvent.click(screen.getByRole('button', { name: '4 km' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    const confirmButtons = screen.getAllByRole('button', { name: 'Save changes' });
    await act(async () => fireEvent.click(confirmButtons[confirmButtons.length - 1]));
    expect(await screen.findByText(/Another admin updated this kitchen just now/)).toBeTruthy();
  });

  it('is read-only for an organization admin', async () => {
    backendRole = 'ORGANIZATION_ADMIN';
    renderPage();
    await screen.findByRole('heading', { name: 'Ameerpet Kitchen' });
    expect(screen.getByText(/Only a Super Admin can change/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Save changes' })).toBeNull();
  });

  it('asks for a kitchen location before road coverage can be set', async () => {
    getCoverage.mockResolvedValue({ data: { limits: {}, kitchens: [kitchen({ center: null, configured: false, radiusMeters: null, maxDeliveryRoadDistanceMeters: null, version: 0 })] } });
    renderPage();
    expect(await screen.findByText(/no latitude and longitude yet/)).toBeTruthy();
  });
});
