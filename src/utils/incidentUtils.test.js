import { describe, it, expect } from 'vitest';
import {
  getPriorityLabel,
  formatDateTime,
  sortIncidents,
  removeDuplicates,
  enrichIncidents
} from './incidentUtils';

describe('incidentUtils', () => {
  describe('getPriorityLabel', () => {
    it('should return "High" for priority 1', () => {
      expect(getPriorityLabel(1)).toBe('High');
    });

    it('should return "Medium" for priority 2', () => {
      expect(getPriorityLabel(2)).toBe('Medium');
    });

    it('should return "Low" for priority 3', () => {
      expect(getPriorityLabel(3)).toBe('Low');
    });

    it('should return "Low" as default for unknown priority values', () => {
      expect(getPriorityLabel(0)).toBe('Low');
      expect(getPriorityLabel(4)).toBe('Low');
      expect(getPriorityLabel(null)).toBe('Low');
      expect(getPriorityLabel(undefined)).toBe('Low');
    });
  });

  describe('formatDateTime', () => {
    it('should format a valid date string to locale format', () => {
      const dateString = '2024-01-15T10:30:00';
      const result = formatDateTime(dateString);

      expect(typeof result).toBe('string');
      expect(result).toBeTruthy();

      const expectedDate = new Date(dateString);
      const expectedResult = expectedDate.toLocaleString();
      expect(result).toBe(expectedResult);
    });

    it('should handle ISO 8601 date format and convert to locale string', () => {
      const dateString = '2024-01-15T10:30:00.000Z';
      const result = formatDateTime(dateString);

      expect(typeof result).toBe('string');
      expect(result).toBeTruthy();

      const expectedDate = new Date(dateString);
      const expectedResult = expectedDate.toLocaleString();
      expect(result).toBe(expectedResult);
    });
  });

  describe('sortIncidents', () => {
    const incidents = [
      { id: 1, priority: 2, datetime: '2024-01-15T10:30:00' },
      { id: 2, priority: 1, datetime: '2024-01-15T11:00:00' },
      { id: 3, priority: 1, datetime: '2024-01-15T09:00:00' },
      { id: 4, priority: 3, datetime: '2024-01-15T12:00:00' },
      { id: 5, priority: 2, datetime: '2024-01-15T08:00:00' }
    ];

    it('should sort incidents by priority ascending (1, 2, 3)', () => {
      const sorted = sortIncidents(incidents);

      expect(sorted[0].priority).toBe(1);
      expect(sorted[1].priority).toBe(1);
      expect(sorted[2].priority).toBe(2);
      expect(sorted[3].priority).toBe(2);
      expect(sorted[4].priority).toBe(3);
    });

    it('should sort incidents with same ascending priority by datetime descending (newest first)', () => {
      const sorted = sortIncidents(incidents);

      // Priority 1 incidents: id 2 (11:00) should come before id 3 (09:00)
      const priority1Incidents = sorted.filter(i => i.priority === 1);
      expect(priority1Incidents[0].id).toBe(2);
      expect(priority1Incidents[1].id).toBe(3);

      // Priority 2 incidents: id 1 (10:30) should come before id 5 (08:00)
      const priority2Incidents = sorted.filter(i => i.priority === 2);
      expect(priority2Incidents[0].id).toBe(1);
      expect(priority2Incidents[1].id).toBe(5);
    });
  });

  describe('removeDuplicates', () => {
    it('should remove duplicate incidents by id', () => {
      const incidents = [
        { id: 1, name: 'Incident A' },
        { id: 2, name: 'Incident B' },
        { id: 1, name: 'Incident A Duplicate' },
        { id: 3, name: 'Incident C' },
        { id: 2, name: 'Incident B Duplicate' }
      ];

      const result = removeDuplicates(incidents);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
      expect(result[2].id).toBe(3);
    });

    it('should keep the first occurrence of duplicate incidents', () => {
      const incidents = [
        { id: 1, name: 'First Occurrence' },
        { id: 1, name: 'Second Occurrence' },
        { id: 1, name: 'Third Occurrence' }
      ];

      const result = removeDuplicates(incidents);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('First Occurrence');
    });

    it('should handle array with no duplicates', () => {
      const incidents = [
        { id: 1, name: 'Incident A' },
        { id: 2, name: 'Incident B' },
        { id: 3, name: 'Incident C' }
      ];

      const result = removeDuplicates(incidents);

      expect(result).toHaveLength(3);
      expect(result).toEqual(incidents);
    });
  });

  describe('enrichIncidents', () => {
    const locations = [
      { id: 1, name: 'Building A' },
      { id: 2, name: 'Building B' },
      { id: 3, name: 'Building C' }
    ];

    const incidents = [
      { id: 101, locationId: 1, priority: 1, name: 'Fire Alarm' },
      { id: 102, locationId: 2, priority: 2, name: 'Water Leak' },
      { id: 103, locationId: 3, priority: 3, name: 'Door Open' }
    ];

    it('should add locationName to each incident', () => {
      const result = enrichIncidents(incidents, locations);

      expect(result[0].locationName).toBe('Building A');
      expect(result[1].locationName).toBe('Building B');
      expect(result[2].locationName).toBe('Building C');
    });

    it('should add priorityLabel to each incident', () => {
      const result = enrichIncidents(incidents, locations);

      expect(result[0].priorityLabel).toBe('High');
      expect(result[1].priorityLabel).toBe('Medium');
      expect(result[2].priorityLabel).toBe('Low');
    });

    it('should preserve original incident properties', () => {
      const result = enrichIncidents(incidents, locations);

      expect(result[0].id).toBe(101);
      expect(result[0].locationId).toBe(1);
      expect(result[0].priority).toBe(1);
      expect(result[0].name).toBe('Fire Alarm');
    });

    it('should set locationName to "Unknown" for non-existent locationId', () => {
      const incidentsWithUnknownLocation = [
        { id: 101, locationId: 999, priority: 1, name: 'Unknown Location Incident' }
      ];

      const result = enrichIncidents(incidentsWithUnknownLocation, locations);

      expect(result[0].locationName).toBe('Unknown');
    });
  });

  describe('Integration Tests', () => {
    it('should process incidents through complete workflow', () => {
      const locations = [
        { id: 1, name: 'Building A' },
        { id: 2, name: 'Building B' }
      ];

      const rawIncidents = [
        { id: 1, locationId: 1, priority: 2, datetime: '2024-01-15T10:30:00' },
        { id: 2, locationId: 2, priority: 1, datetime: '2024-01-15T11:00:00' },
        { id: 1, locationId: 1, priority: 2, datetime: '2024-01-15T10:30:00' },
        { id: 3, locationId: 1, priority: 1, datetime: '2024-01-15T09:00:00' }
      ];

      // Remove duplicates
      const unique = removeDuplicates(rawIncidents);
      expect(unique).toHaveLength(3);

      // Enrich with location names and priority labels
      const enriched = enrichIncidents(unique, locations);
      expect(enriched[0].locationName).toBeTruthy();
      expect(enriched[0].priorityLabel).toBeTruthy();

      // Sort by priority and datetime
      const sorted = sortIncidents(enriched);

      // First two should be priority 1, sorted by datetime descending
      expect(sorted[0].priority).toBe(1);
      expect(sorted[1].priority).toBe(1);
      expect(sorted[0].id).toBe(2);
      expect(sorted[1].id).toBe(3);

      // Last should be priority 2
      expect(sorted[2].priority).toBe(2);
      expect(sorted[2].id).toBe(1);
    });
  });
});
