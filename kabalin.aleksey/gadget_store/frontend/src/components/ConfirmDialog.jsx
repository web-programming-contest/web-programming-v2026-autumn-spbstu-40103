export default function ConfirmDialog({message, onCancel, onConfirm}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <section
        className="modal confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onCancel}
          aria-label="Закрыть"
        >
          ×
        </button>
        <h2 className="visually-hidden" id="confirm-title">
          Подтверждение удаления
        </h2>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={onCancel}
          >
            Отмена
          </button>
          <button className="btn btn-primary" type="button" onClick={onConfirm}>
            Да, удалить
          </button>
        </div>
      </section>
    </div>
  );
}
