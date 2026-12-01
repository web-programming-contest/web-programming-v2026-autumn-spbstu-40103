export async function api(path, {data, signal} = {}) {
  const options = {signal};
  if (data !== undefined) {
    options.method = 'POST';
    options.headers = {'Content-Type': 'application/json'};
    options.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Не удалось связаться с сервером. Попробуйте ещё раз.', {
      cause: error,
    });
  }
  if (response.status === 204) {
    return null;
  }

  const result = await response.json().catch(() => undefined);
  if (
    !response.ok ||
    result === undefined ||
    (result === null && path !== '/session')
  ) {
    if (response.status === 401 && path !== '/login') {
      window.dispatchEvent(new Event('gadget:session-expired'));
    }
    const error = new Error(
      result?.message ||
        'Сервер не смог обработать запрос. Попробуйте ещё раз.',
    );
    error.fields = result?.errors ?? {};
    throw error;
  }
  return result;
}
