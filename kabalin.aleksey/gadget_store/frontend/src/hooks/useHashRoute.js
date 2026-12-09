import {useEffect, useState} from 'react';

function readRoute() {
  return location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
}

export default function useHashRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return route;
}
