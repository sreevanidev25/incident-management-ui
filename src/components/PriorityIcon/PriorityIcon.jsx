import alarmHigh from '../../img/alarm-high.svg';
import alarmMedium from '../../img/alarm-medium.svg';
import alarmLow from '../../img/alarm-low.svg';

const PriorityIcon = ({ priority }) => {
  const iconMap = {
    1: alarmHigh,
    2: alarmMedium,
    3: alarmLow
  };

  const labelMap = {
    1: 'High priority',
    2: 'Medium priority',
    3: 'Low priority'
  };

  return (
    <img 
      src={iconMap[priority]} 
      alt={labelMap[priority]}
      className="priority-icon"
      width="24"
      height="24"
    />
  );
};

export default PriorityIcon;