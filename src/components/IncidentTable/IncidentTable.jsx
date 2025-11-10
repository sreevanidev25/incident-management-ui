import { useState, useEffect } from 'react';
import { useIncidents } from '../../hooks/useIncidents';
import PriorityIcon from '../PriorityIcon/PriorityIcon';
import { formatDateTime } from '../../utils/incidentUtils';
import './IncidentTable.scss';

const IncidentTable = () => {
  const { incidents, loading, error } = useIncidents();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);

  // Handle responsive resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (loading) {
    return <div className="incidents-loading">Loading incidents...</div>;
  }

  if (error) {
    return <div className="incidents-error">Error: {error}</div>;
  }

  return (
    <div className="incidents-container">
      <h3 className="incidents-title">Incidents</h3>
      
      {isMobile ? (
        <IncidentList incidents={incidents} />
      ) : (
        <IncidentTableView incidents={incidents} />
      )}
    </div>
  );
};

// Desktop Table View
const IncidentTableView = ({ incidents }) => {
  return (
    <div className="incidents-table-wrapper">
      <table className="incidents-table">
        <thead>
          <tr>
            <th>Priority</th>
            <th>Incident Name</th>
            <th>Date and Time</th>
            <th>Priority Level</th>
            <th>Location Name</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.id} className="incident-row">
              <td className="priority-cell">
                <PriorityIcon priority={incident.priority} />
              </td>
              <td>{incident.name}</td>
              <td>{formatDateTime(incident.datetime)}</td>
              <td>
                <span className={`priority-badge priority-${incident.priority}`}>
                  {incident.priorityLabel}
                </span>
              </td>
              <td>{incident.locationName}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Mobile List View
const IncidentList = ({ incidents }) => {
  return (
    <div className="incidents-list">
      {incidents.map((incident) => (
        <div key={incident.id} className="incident-card">
          <div className="incident-card-header">
            <PriorityIcon priority={incident.priority} />
          </div>
          <div className="incident-card-body">
            <span>
              {formatDateTime(incident.datetime)}
            </span>
            <span className="incident-location">{incident.locationName}</span>
            <span className="incident-name">{incident.name}</span>
            <span className={`priority-badge priority-${incident.priority}`}>
              {incident.priorityLabel}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default IncidentTable;
