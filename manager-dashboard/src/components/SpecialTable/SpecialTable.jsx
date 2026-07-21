import { Link } from 'react-router-dom';
import { getMediaUrl } from '../../api/httpClient.js';
import './SpecialTable.css';

export function SpecialTable({ specials, onToggleStatus, onDelete }) {
  if (specials.length === 0) {
    return <p className="special-table__empty">No specials found.</p>;
  }

  return (
    <div className="special-table__wrapper">
      <table className="special-table">
        <thead>
          <tr>
            <th>Media</th>
            <th>Title</th>
            <th>Dish</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {specials.map((special) => (
            <SpecialTableRow
              key={special.id}
              special={special}
              onToggleStatus={onToggleStatus}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SpecialTableRow({ special, onToggleStatus, onDelete }) {
  const mediaUrl = getMediaUrl(special.media_path);

  return (
    <tr>
      <td>
        {mediaUrl ? (
          special.media_type === 'video' ? (
            <video src={mediaUrl} className="special-table__thumb" muted />
          ) : (
            <img src={mediaUrl} alt={special.title} className="special-table__thumb" />
          )
        ) : (
          <span className="special-table__no-media">—</span>
        )}
      </td>
      <td>{special.title}</td>
      <td>{special.dish_name}</td>
      <td>${Number(special.price).toFixed(2)}</td>
      <td>
        <button
          type="button"
          className={`special-table__status ${special.is_active ? 'is-active' : 'is-inactive'}`}
          onClick={() => onToggleStatus(special)}
        >
          {special.is_active ? 'Active' : 'Inactive'}
        </button>
      </td>
      <td className="special-table__actions">
        <Link to={`/specials/${special.id}/edit`}>Edit</Link>
        <button type="button" onClick={() => onDelete(special)}>
          Delete
        </button>
      </td>
    </tr>
  );
}
