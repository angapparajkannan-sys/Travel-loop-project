import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FiMenu, FiTrash2, FiPlus, FiClock, FiDollarSign } from 'react-icons/fi';
import { motion } from 'framer-motion';

const SortableStopItem = ({ stop, index, onRemove, onAddActivity, onRemoveActivity }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} className="card" {...attributes}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div {...listeners} style={{ cursor: 'grab', fontSize: '20px' }}>
          <FiMenu />
        </div>
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', flex: 1 }}>
          {index + 1}. {stop.city?.name}
        </h3>
        <button onClick={onAddActivity} className="btn-secondary" style={{ padding: '4px 12px' }}>
          <FiPlus /> Activity
        </button>
        <button onClick={onRemove} className="btn-secondary" style={{ background: '#fee2e2', color: '#dc2626' }}>
          <FiTrash2 />
        </button>
      </div>
      <div style={{ marginBottom: '12px', fontSize: '14px', color: '#64748b' }}>
        <FiCalendar style={{ display: 'inline', marginRight: '6px' }} />
        {stop.start_date} → {stop.end_date}
      </div>
      <div className="activities-list" style={{ marginTop: '12px' }}>
        {stop.activities?.length === 0 ? (
          <p style={{ fontSize: '14px', color: '#94a3b8', fontStyle: 'italic' }}>No activities scheduled</p>
        ) : (
          stop.activities?.map(act => (
            <div key={act.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 0', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ flex: 1 }}>
                <strong>{act.activity.name}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  <FiClock style={{ display: 'inline', marginRight: '4px' }} />
                  {act.scheduled_time ? new Date(act.scheduled_time).toLocaleString() : 'Time TBD'}
                </div>
              </div>
              <div style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiDollarSign /> ${act.activity.estimated_cost}
              </div>
              <button onClick={() => onRemoveActivity(stop.id, act.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}>
                <FiTrash2 />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SortableStopItem;