import {useState} from 'react';

export default function LoginPage({onLogin, showToast}) {
  const [form, setForm] = useState({username: '', password: ''});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState('');
  const errors = {
    username:
      submitted && !form.username.trim() ? 'Заполните обязательное поле' : '',
    password: submitted && !form.password ? 'Заполните обязательное поле' : '',
  };

  async function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError('');
    if (!form.username.trim() || !form.password) {
      return;
    }
    setPending(true);
    try {
      await onLogin({username: form.username.trim(), password: form.password});
    } catch (error) {
      setServerError(error.message);
      showToast(error.message, true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="login-art login-art-left" aria-hidden="true" />
      <div className="login-art login-art-right" aria-hidden="true" />
      <div className="auth-wrap">
        <h1>Добро пожаловать!</h1>
        <div className="auth-card">
          <form noValidate onSubmit={submit}>
            <div className="form-row">
              <label htmlFor="username">
                Логин <span>*</span>
              </label>
              <input
                id="username"
                name="username"
                className={`field ${errors.username ? 'invalid' : ''}`}
                autoComplete="username"
                value={form.username}
                aria-invalid={Boolean(errors.username)}
                aria-describedby="username-error"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    username: event.target.value,
                  }))
                }
              />
              <div className="field-help" id="username-error">
                {errors.username}
              </div>
            </div>
            <div className="form-row">
              <label htmlFor="password">
                Пароль <span>*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className={`field ${errors.password ? 'invalid' : ''}`}
                autoComplete="current-password"
                value={form.password}
                aria-invalid={Boolean(errors.password)}
                aria-describedby="password-error"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
              />
              <div className="field-help" id="password-error">
                {errors.password}
              </div>
            </div>
            {serverError && (
              <div className="field-help" role="alert">
                {serverError}
              </div>
            )}
            <button
              className="btn btn-primary"
              type="submit"
              disabled={pending}
            >
              {pending ? 'Входим…' : 'Войти'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
