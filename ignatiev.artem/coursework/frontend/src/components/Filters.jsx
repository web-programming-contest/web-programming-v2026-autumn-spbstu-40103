import {useState} from 'react';

const categoryOrder = [
  'Смартфоны',
  'Фитнес браслеты',
  'Портативная акустика',
  'Очки виртуальной реальности',
  'Электротранспорт',
  'Умные часы',
];
const colorOrder = [
  'Красный',
  'Оранжевый',
  'Жёлтый',
  'Зелёный',
  'Голубой',
  'Синий',
  'Фиолетовый',
];
const emptyFilters = {min: '', max: '', categories: [], colors: []};

export default function Filters({products, onApply, onReset}) {
  const [values, setValues] = useState(emptyFilters);
  const [error, setError] = useState('');
  const categories = [
    ...new Set([...categoryOrder, ...products.map((item) => item.category)]),
  ];
  const colors = [
    ...new Set([...colorOrder, ...products.map((item) => item.color)]),
  ];
  const prices = products.map((item) => item.price);
  const minimum = Math.min(...prices);
  const maximum = Math.max(...prices);
  const low = Math.min(
    maximum,
    Math.max(minimum, Number(values.min || minimum)),
  );
  const high = Math.min(maximum, Math.max(low, Number(values.max || maximum)));
  const span = maximum - minimum;

  function changeRange(field, value) {
    const price = Number(value);
    if (field === 'min') {
      setValues({...values, min: String(Math.min(price, high))});
    } else {
      setValues({...values, max: String(Math.max(price, low))});
    }
    setError('');
  }

  function toggle(field, value) {
    const current = values[field];
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
    setValues({...values, [field]: next});
  }

  function submit(event) {
    event.preventDefault();
    const {min, max} = values;
    if (
      (min && Number(min) < 0) ||
      (max && Number(max) < 0) ||
      (min && max && Number(min) > Number(max))
    ) {
      setError('Укажите корректный диапазон цен');
      return;
    }
    setError('');
    onApply(values);
  }

  function reset() {
    setValues(emptyFilters);
    setError('');
    onReset();
  }

  return (
    <form
      className="filters"
      aria-label="Фильтры каталога"
      onSubmit={submit}
      noValidate
    >
      <fieldset>
        <legend>Цена, ₽</legend>
        <div className="price-fields">
          <label className="field">
            От
            <input
              type="number"
              min="0"
              aria-invalid={Boolean(error)}
              value={values.min}
              placeholder={String(minimum)}
              onChange={(event) =>
                setValues({...values, min: event.target.value})
              }
            />
          </label>
          <label className="field">
            До
            <input
              type="number"
              min="0"
              aria-invalid={Boolean(error)}
              value={values.max}
              placeholder={String(maximum)}
              onChange={(event) =>
                setValues({...values, max: event.target.value})
              }
            />
          </label>
        </div>
        {error && (
          <span className="field-error" role="alert">
            {error}
          </span>
        )}
        {span > 0 && (
          <div
            className="price-slider"
            style={{
              '--price-start': `${((low - minimum) / span) * 100}%`,
              '--price-end': `${((high - minimum) / span) * 100}%`,
            }}
          >
            <input
              className="price-handle"
              type="range"
              min={minimum}
              max={maximum}
              value={low}
              aria-label="Минимальная цена"
              onChange={(event) => changeRange('min', event.target.value)}
            />
            <input
              className="price-handle"
              type="range"
              min={minimum}
              max={maximum}
              value={high}
              aria-label="Максимальная цена"
              onChange={(event) => changeRange('max', event.target.value)}
            />
          </div>
        )}
      </fieldset>
      {[
        ['categories', 'Тип товара', categories],
        ['colors', 'Цвет', colors],
      ].map(([field, title, options]) => (
        <fieldset key={field}>
          <legend>{title}</legend>
          {options.map((option) => (
            <label key={option} className="choice">
              <input
                type="checkbox"
                checked={values[field].includes(option)}
                onChange={() => toggle(field, option)}
              />
              {option}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="filter-actions">
        <button type="submit" className="button">
          Показать
        </button>
        <button type="button" className="text-button pink-text" onClick={reset}>
          Сбросить
        </button>
      </div>
    </form>
  );
}
