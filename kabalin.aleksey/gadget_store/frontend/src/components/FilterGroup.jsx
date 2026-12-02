export default function FilterGroup({title, values, selected, onChange}) {
  const allSelected =
    !selected || selected.length === 0 || selected.length === values.length;
  const toggle = (value) => {
    let next;
    if (
      !selected ||
      selected.length === 0 ||
      selected.length === values.length
    ) {
      next = values.filter((item) => item !== value);
    } else {
      next = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value];
    }
    onChange(
      next.length === 0 || next.length === values.length ? undefined : next,
    );
  };

  return (
    <fieldset className="filter-group">
      <legend className="filter-title">{title}</legend>
      <div className="check-list">
        {values.map((value) => (
          <label className="check-label" key={value}>
            <input
              type="checkbox"
              checked={allSelected || selected.includes(value)}
              onChange={() => toggle(value)}
            />
            {value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
