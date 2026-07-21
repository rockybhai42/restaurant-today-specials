import { useState, useEffect } from 'react';
import { fetchPublicSpecials } from '../../api/specialsApi.js';
import { SignageDisplay } from '../../components/SignageDisplay/SignageDisplay.jsx';
import './HomePage.css';

const REFRESH_INTERVAL_MS =8 * 60 * 1000;

/**
 * Fetches the active specials playlist on load, then silently refreshes
 * it every REFRESH_INTERVAL_MS so a display left running for hours picks
 * up newly added/edited/removed specials without anyone touching it.
 *
 * A failed background refresh never disturbs the display — an
 * unattended screen showing slightly stale data through a momentary
 * network blip is far better than one that drops to an error page. Only
 * a failure on the very first load surfaces an error.
 */
export function HomePage() {
  const [specials, setSpecials] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    function loadSpecials() {
      fetchPublicSpecials({ limit: 50 })
        .then((response) => {
          if (isCancelled) return;
          setSpecials(response.data.specials);
          setStatus('ready');
        })
        .catch((err) => {
          if (isCancelled) return;
          console.error('Failed to load specials playlist:', err.message);
          setStatus((prevStatus) => {
            if (prevStatus !== 'loading') return prevStatus;
            setError(err.message);
            return 'error';
          });
        });
    }

    loadSpecials();
    const intervalId = window.setInterval(loadSpecials, REFRESH_INTERVAL_MS);

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="home-page__status">
        <p>Loading…</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="home-page__status home-page__status--error">
        <p>{error}</p>
      </div>
    );
  }

  return <SignageDisplay specials={specials} />;
}
