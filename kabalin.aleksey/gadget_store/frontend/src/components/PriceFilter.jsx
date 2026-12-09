function rangeTrack({minimum, maximum}) {
  const start = (Math.max(0, Math.min(minimum, maximum)) / 100000) * 100;
  const end = (Math.min(100000, Math.max(minimum, maximum)) / 100000) * 100;
  return {
    '--range-start': `${start}%`,
    '--range-size': `${Math.max(0, end - start)}%`,
  };
}

export default function PriceFilter({value, onChange}) {
  const minimum =
    value.min === undefined || value.min === '' || value.min === null
      ? 0
      : Number(value.min);
  const maximum =
    value.max === undefined || value.max === '' || value.max === null
      ? 100000
      : Number(value.max);
  const update = (key, next) => onChange({...value, [key]: next});

  return (
    <div className="filter-group price-filter">
      <div className="filter-title">Цена, ₽</div>
      <div className="price-inputs">
        <label className="visually-hidden" htmlFor="min-price">
          Цена от
        </label>
        <input
          id="min-price"
          className="field"
          type="number"
          min="0"
          placeholder="От"
          value={value.min ?? ''}
          onChange={(event) => update('min', event.target.value)}
        />
        <label className="visually-hidden" htmlFor="max-price">
          Цена до
        </label>
        <input
          id="max-price"
          className="field"
          type="number"
          min="0"
          placeholder="До"
          value={value.max ?? ''}
          onChange={(event) => update('max', event.target.value)}
        />
      </div>
      <div className="price-slider" style={rangeTrack({minimum, maximum})}>
        <input
          type="range"
          min="0"
          max="100000"
          step="1000"
          value={Math.min(minimum, maximum)}
          aria-label="Минимальная цена"
          onChange={(event) => update('min', event.target.value)}
        />
        <input
          type="range"
          min="0"
          max="100000"
          step="1000"
          value={Math.max(minimum, maximum)}
          aria-label="Максимальная цена"
          onChange={(event) => update('max', event.target.value)}
        />
      </div>
    </div>
  );
}
