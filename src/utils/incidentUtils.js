export const getPriorityLabel = (priority) => {
  switch (priority) {
    case 1: return 'High';
    case 2: return 'Medium';
    case 3: return 'Low';
    default: return 'Low';
  }
};

export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  let options = {
    hour12: true 
  };
  return date.toLocaleString(undefined, options);
};

export const sortIncidents = (incidents) => {
  return [...incidents].sort((a, b) => {
    // First: Priority ascending (1, 2, 3)
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    // Second: DateTime descending (newest first)
    return new Date(b.datetime).getTime() - new Date(a.datetime).getTime();
  });
};

export const removeDuplicates = (incidents) => {
  const seen = new Set();
  return incidents.filter(incident => {
    if (seen.has(incident.id)) {
      return false;
    }
    seen.add(incident.id);
    return true;
  });
};

export const enrichIncidents = (incidents, locations) => {
  const locationMap = new Map(locations.map(loc => [loc.id, loc.name]));
  
  return incidents.map(incident => ({
    ...incident,
    locationName: locationMap.get(incident.locationId) || 'Unknown',
    priorityLabel: getPriorityLabel(incident.priority)
  }));
};