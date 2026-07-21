import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchAdminSpecials, updateSpecialStatus, deleteSpecial } from '../../api/specialsApi.js';
import { SpecialTable } from '../../components/SpecialTable/SpecialTable.jsx';
import { Pagination } from '../../components/Pagination/Pagination.jsx';
import './SpecialsListPage.css';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export function SpecialsListPage() {
  const { manager, logout } = useAuth();
  const [specials, setSpecials] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSpecials = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetchAdminSpecials({ search: appliedSearch, is_active: statusFilter, page });
      setSpecials(response.data.specials);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, statusFilter, page]);

  useEffect(() => {
    loadSpecials();
  }, [loadSpecials]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function handleStatusFilterChange(event) {
    setStatusFilter(event.target.value);
    setPage(1);
  }

  async function handleToggleStatus(special) {
    try {
      await updateSpecialStatus(special.id, !special.is_active);
      loadSpecials();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(special) {
    if (!window.confirm(`Delete "${special.title}"? This cannot be undone.`)) return;

    try {
      await deleteSpecial(special.id);
      loadSpecials();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="specials-list-page">
      <header className="specials-list-page__header">
        <h1>Today's Specials</h1>
        <div className="specials-list-page__account">
          <span>{manager.name}</span>
          <button type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <div className="specials-list-page__toolbar">
        <form className="specials-list-page__search" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            placeholder="Search title or dish name…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <select value={statusFilter} onChange={handleStatusFilterChange}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button type="submit">Search</button>
        </form>
        <Link className="specials-list-page__new-button" to="/specials/new">
          + New Special
        </Link>
      </div>

      {error && <p className="specials-list-page__error">{error}</p>}

      {isLoading ? (
        <p>Loading…</p>
      ) : (
        <>
          <SpecialTable specials={specials} onToggleStatus={handleToggleStatus} onDelete={handleDelete} />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
