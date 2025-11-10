import { useState, useEffect } from 'react';
import fakeApi from '../js/fake-api';
import { 
  removeDuplicates, 
  enrichIncidents, 
  sortIncidents 
} from '../utils/incidentUtils';

export const useIncidents = () => {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch all locations
        const locations = await fakeApi.getLocations();
        
        // 2. Fetch incidents from all locations
        const incidentPromises = locations.map(location =>
          fakeApi.getIncidentsByLocationId(location.id)
        );
        const incidentArrays = await Promise.all(incidentPromises);
        
        // 3. Flatten all incidents into single array
        const allIncidents = incidentArrays.flat();
        
        // 4. Remove duplicates by ID
        const uniqueIncidents = removeDuplicates(allIncidents);
        
        // 5. Enrich with location names and priority labels
        const enriched = enrichIncidents(uniqueIncidents, locations);
        
        // 6. Sort by priority (asc) then datetime (desc)
        const sorted = sortIncidents(enriched);
        
        setIncidents(sorted);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch incidents');
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  return { incidents, loading, error };
};
