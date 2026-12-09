export default function QuantityControl({
  quantity,
  onDecrease,
  onIncrease,
  label = 'Количество',
}) {
  return (
    <div className="quantity" aria-label={label}>
      <button
        type="button"
        aria-label="Уменьшить количество"
        onClick={onDecrease}
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        aria-label="Увеличить количество"
        onClick={onIncrease}
      >
        +
      </button>
    </div>
  );
}
