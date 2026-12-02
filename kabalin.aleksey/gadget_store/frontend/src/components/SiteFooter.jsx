export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-about">
          <a className="brand footer-brand" href="#/">
            <span className="brand-mark" aria-hidden="true">
              G
            </span>
            <span>
              Gadget<span className="brand-light"> Hub</span>
            </span>
          </a>
          <p>Магазин надежных гаджетов</p>
          <small className="copyright">
            © 2024 ООО “Гаджет Хаб”. Все права защищены
          </small>
        </div>
        <a className="footer-phone" href="tel:88006783424">
          <img src="/assets/images/icons/mobile.svg" alt="" />8 (800) 678-34-24
        </a>
        <div className="social" aria-label="Мы в социальных сетях">
          <a href="#" aria-label="ВКонтакте">
            <img src="/assets/images/social icons/vk.png" alt="" />
          </a>
          <a href="#" aria-label="Telegram">
            <img src="/assets/images/social icons/telegram.png" alt="" />
          </a>
          <a href="#" aria-label="WhatsApp">
            <img src="/assets/images/social icons/whatsapp.png" alt="" />
          </a>
        </div>
      </div>
    </footer>
  );
}
