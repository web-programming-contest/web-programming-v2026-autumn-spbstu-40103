export default function OrderSuccessDialog({order, onClose}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal success-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>
        <img
          className="success-illustration"
          src="/assets/design/order-success.png"
          alt=""
        />
        <h2 id="success-title">Спасибо за заказ!</h2>
        <p>Номер заказа {order.id}.</p>
        <p>
          Мы свяжемся с вами в течение 10 минут,
          <br />
          чтобы уточнить удобное для вас время доставки
        </p>
        <div className="success-actions">
          <button className="btn btn-primary" type="button" onClick={onClose}>
            Ок
          </button>
        </div>
      </section>
    </div>
  );
}
