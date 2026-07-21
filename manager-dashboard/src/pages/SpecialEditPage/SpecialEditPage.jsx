import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { SpecialForm } from '../../components/SpecialForm/SpecialForm.jsx';
import { fetchAdminSpecial, createSpecial, updateSpecial } from '../../api/specialsApi.js';
import { getMediaUrl } from '../../api/httpClient.js';
import './SpecialEditPage.css';

/**
 * Handles both "create" and "edit" — mode is derived from whether :id is
 * present in the route, avoiding two near-identical pages/forms.
 */
export function SpecialEditPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [special, setSpecial] = useState(null);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    fetchAdminSpecial(id)
      .then((response) => setSpecial(response.data.special))
      .catch((err) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [id, isEditMode]);

  async function handleSubmit(formData) {
    if (isEditMode) {
      await updateSpecial(id, formData);
    } else {
      await createSpecial(formData);
    }
    navigate('/', { replace: true });
  }

  return (
    <div className="special-edit-page">
      <Link to="/" className="special-edit-page__back">
        &larr; Back to specials
      </Link>
      <h1>{isEditMode ? 'Edit Special' : 'New Special'}</h1>

      {isLoading && <p>Loading…</p>}
      {loadError && <p className="special-edit-page__error">{loadError}</p>}

      {!isLoading && !loadError && (
        <SpecialForm
          initialValues={
            special
              ? {
                  title: special.title,
                  dish_name: special.dish_name,
                  price: special.price,
                  description: special.description ?? '',
                }
              : undefined
          }
          existingMediaUrl={special ? getMediaUrl(special.media_path) : null}
          onSubmit={handleSubmit}
          submitLabel={isEditMode ? 'Save changes' : 'Create special'}
        />
      )}
    </div>
  );
}
