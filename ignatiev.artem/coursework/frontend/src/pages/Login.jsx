import {useContext, useState} from 'react';
import {Navigate} from 'react-router-dom';
import {AuthContext} from '../context/AuthContext.jsx';
import Modal from '../components/Modal.jsx';

export default function Login() {
  const {login, user} = useContext(AuthContext);
  const [values, setValues] = useState({username: '', password: ''});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [pending, setPending] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  function change(event) {
    const {name, value} = event.target;
    setValues({...values, [name]: value});
    setErrors({...errors, [name]: ''});
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    for (const [name, value] of Object.entries(values)) {
      if (!value.trim()) {
        nextErrors[name] = 'Заполните обязательное поле';
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || pending) {
      return;
    }
    setPending(true);
    try {
      await login(values.username.trim(), values.password);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="login-page">
      <h1>Добро пожаловать!</h1>
      <form className="login-form" onSubmit={submit} noValidate>
        {[
          ['username', 'Логин', 'text', 'username'],
          ['password', 'Пароль', 'password', 'current-password'],
        ].map(([name, label, type, autoComplete]) => (
          <div className="field" key={name}>
            <label htmlFor={`login-${name}`}>{label}</label>
            <div className="required-field">
              <input
                id={`login-${name}`}
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={change}
                maxLength={name === 'username' ? 80 : 72}
                required
                aria-invalid={Boolean(errors[name])}
                aria-describedby={
                  errors[name] ? `login-error-${name}` : undefined
                }
              />
            </div>
            {errors[name] && (
              <span className="field-error" id={`login-error-${name}`}>
                {errors[name]}
              </span>
            )}
          </div>
        ))}
        <button type="submit" className="button" disabled={pending}>
          {pending ? 'Вход…' : 'Войти'}
        </button>
      </form>
      {serverError && (
        <Modal title="Ошибка входа" onClose={() => setServerError('')}>
          <h2>Ошибка входа</h2>
          <p>{serverError}</p>
          <div className="modal-actions">
            <button
              type="button"
              className="button"
              onClick={() => setServerError('')}
            >
              Ок
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
