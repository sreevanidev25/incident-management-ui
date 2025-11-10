import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import IncidentTable from './IncidentTable';
import { useIncidents } from '../../hooks/useIncidents';

vi.mock('../../hooks/useIncidents');

vi.mock('../../utils/incidentUtils', () => ({
  formatDateTime: (dateString) => `Formatted: ${dateString}`
}));

describe('IncidentTable Tests', () => {
  let originalInnerWidth;

  beforeEach(() => {
    originalInnerWidth = window.innerWidth;
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth
    });
    vi.clearAllMocks();
  });

  const mockIncidents = [
    {
      id: 1,
      name: 'Fire Alarm Triggered',
      datetime: '2024-01-15T10:30:00',
      priority: 1,
      priorityLabel: 'High',
      locationName: 'Building A'
    },
    {
      id: 2,
      name: 'Water Leak Detected',
      datetime: '2024-01-15T11:45:00',
      priority: 2,
      priorityLabel: 'Medium',
      locationName: 'Building B'
    },
    {
      id: 3,
      name: 'Door Left Open',
      datetime: '2024-01-15T12:00:00',
      priority: 3,
      priorityLabel: 'Low',
      locationName: 'Building C'
    }
  ];

  it('should display error message when incident fetching fails', () => {
    const errorMessage = 'Failed to fetch incidents';
    useIncidents.mockReturnValue({
      incidents: [],
      loading: false,
      error: errorMessage
    });

    render(<IncidentTable />);

    expect(screen.getByText(`Error: ${errorMessage}`)).toBeInTheDocument();
    expect(screen.queryByText('Incidents')).not.toBeInTheDocument();
  });

  it('should render desktop table view with all incident data when screen width >= 600px', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024
    });

    useIncidents.mockReturnValue({
      incidents: mockIncidents,
      loading: false,
      error: null
    });

    render(<IncidentTable />);

    expect(screen.getByRole('table')).toBeInTheDocument();

    expect(screen.getByText('Priority')).toBeInTheDocument();
    expect(screen.getByText('Incident Name')).toBeInTheDocument();
    expect(screen.getByText('Date and Time')).toBeInTheDocument();
    expect(screen.getByText('Priority Level')).toBeInTheDocument();
    expect(screen.getByText('Location Name')).toBeInTheDocument();

    expect(screen.getByText('Fire Alarm Triggered')).toBeInTheDocument();
    expect(screen.getByText('Water Leak Detected')).toBeInTheDocument();
    expect(screen.getByText('Door Left Open')).toBeInTheDocument();
    expect(screen.getByText('Building A')).toBeInTheDocument();
    expect(screen.getByText('Building B')).toBeInTheDocument();
    expect(screen.getByText('Building C')).toBeInTheDocument();
  });

  it('should render mobile card view when screen width < 600px', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 400
    });

    useIncidents.mockReturnValue({
      incidents: mockIncidents,
      loading: false,
      error: null
    });

    render(<IncidentTable />);

    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    const cards = document.querySelectorAll('.incident-card');
    expect(cards).toHaveLength(3);

    expect(screen.getByText('Fire Alarm Triggered')).toBeInTheDocument();
    expect(screen.getByText('Water Leak Detected')).toBeInTheDocument();
    expect(screen.getByText('Door Left Open')).toBeInTheDocument();
  });

  it('should display formatted datetime for all incidents', () => {
    useIncidents.mockReturnValue({
      incidents: mockIncidents,
      loading: false,
      error: null
    });

    render(<IncidentTable />);

    expect(screen.getByText('Formatted: 2024-01-15T10:30:00')).toBeInTheDocument();
    expect(screen.getByText('Formatted: 2024-01-15T11:45:00')).toBeInTheDocument();
    expect(screen.getByText('Formatted: 2024-01-15T12:00:00')).toBeInTheDocument();
  });

  it('should display priority badges with correct priority labels', () => {
    useIncidents.mockReturnValue({
      incidents: mockIncidents,
      loading: false,
      error: null
    });

    render(<IncidentTable />);

    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('should properly clean up event listeners when component unmounts', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

    useIncidents.mockReturnValue({
      incidents: mockIncidents,
      loading: false,
      error: null
    });

    const { unmount } = render(<IncidentTable />);
    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});
