import { useState } from 'react';
import './SpecialForm.css';

const EMPTY_VALUES = { title: '', dish_name: '', price: '', description: '' };

/**
 * Shared form for both creating and editing a special. Edit mode is
 * signaled by passing initialValues; the caller (SpecialEditPage) owns
 * fetching the existing record and deciding create vs. update.
 */
export function SpecialForm({ initialValues, existingMediaUrl, onSubmit, submitLabel }) {
  const [values, setValues] = useState({ ...EMPTY_VALUES, ...initialValues });
  const [mediaFile, setMediaFile] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set('title', values.title);
      formData.set('dish_name', values.dish_name);
      formData.set('price', values.price);
      formData.set('description', values.description);
      if (mediaFile) {
        formData.set('media', mediaFile);
      }

      await onSubmit(formData);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="special-form" onSubmit={handleSubmit}>
      {error && <p className="special-form__error">{error}</p>}

      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        value={values.title}
        onChange={handleChange}
        required
        maxLength={150}
      />

      <label htmlFor="dish_name">Dish name</label>
      <input
        id="dish_name"
        name="dish_name"
        value={values.dish_name}
        onChange={handleChange}
        required
        maxLength={150}
      />

      <label htmlFor="price">Price</label>
      <input
        id="price"
        name="price"
        type="number"
        min="0"
        step="0.01"
        value={values.price}
        onChange={handleChange}
        required
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        value={values.description}
        onChange={handleChange}
        rows={4}
      />

      <label htmlFor="media">Photo or video (jpg, png, webp, mp4)</label>
      {existingMediaUrl && !mediaFile && (
        <p className="special-form__current-media">
          Current file:{' '}
          <a href={existingMediaUrl} target="_blank" rel="noreferrer">
            view
          </a>
        </p>
      )}
      <input
        id="media"
        name="media"
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4"
        onChange={(event) => setMediaFile(event.target.files[0] ?? null)}
      />

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
