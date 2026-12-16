import './index.css';

// Eski tabriklar (avval yuborilgan havolalar), egasining javoblar sahifasi va admin panel
const fonts = document.createElement('link');
fonts.rel = 'stylesheet';
fonts.href = 'https://fonts.googleapis.com/css2?family=Allura&family=Baloo+2:wght@600;700&family=Comfortaa:wght@500;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Dancing+Script:wght@600;700&family=Great+Vibes&family=Lobster&family=Lora:ital,wght@0,600;1,500&family=Montserrat:wght@400;500;600;700;800&family=Pacifico&family=Parisienne&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Righteous&display=swap';
document.head.append(fonts);
document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1, user-scalable=no, viewport-fit=cover');
document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#1a0f24');
document.title = 'Tabrik';

export { default } from './App';
