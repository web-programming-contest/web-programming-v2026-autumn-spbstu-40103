const socials = [
  {name: 'ВКонтакте', url: 'https://vk.com/', icon: 'vk'},
  {name: 'Telegram', url: 'https://telegram.org/', icon: 'telegram'},
  {name: 'WhatsApp', url: 'https://www.whatsapp.com/', icon: 'whatsapp'},
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <div className="footer-name">Gadget Hub</div>
          <p>Магазин надежных гаджетов</p>
          <p className="copyright">
            © 2024 ООО “Гаджет Хаб”. Все права защищены
          </p>
        </div>
        <a className="footer-phone" href="tel:+78006783424">
          <img src="/assets/icons/mobile.svg" alt="" />8 (800) 678-34-24
        </a>
        <div className="footer-socials">
          {socials.map(({name, url, icon}) => (
            <a key={icon} href={url} aria-label={name}>
              <img src={`/assets/social/${icon}.png`} alt="" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
