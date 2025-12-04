document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') { AOS.init({ duration: 800, once: true }); }
  const navbar = document.querySelector('.navbar.fixed-top');
  let lastScrollTop = 0;
  if (navbar) {
    window.addEventListener('scroll', () => {
      let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      navbar.classList.toggle('navbar-hidden', scrollTop > lastScrollTop && scrollTop > 100);
      navbar.classList.toggle('scrolled', scrollTop > 50);
      lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });
  }

  function parseJwt(token) {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      return null;
    }
  }

  const token = localStorage.getItem('authToken');

  if (token) {
    const userData = parseJwt(token); // Decodifica para pegar o nome

    if (userData && userData.name) {
      const navAuthSection = document.getElementById('nav-auth-section');
      if (navAuthSection) {
        navAuthSection.innerHTML = `
          <div class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" id="navbarUserDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
              Olá, ${userData.name}
            </a>
            <ul class="dropdown-menu dropdown-menu-dark dropdown-menu-end" aria-labelledby="navbarUserDropdown">
              <li><a class="dropdown-item" href="#">Meu Perfil</a></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item" href="#" id="logoutBtn">Sair</a></li>
            </ul>
          </div>
        `;

        const logoutButton = document.getElementById('logoutBtn');
        if (logoutButton) {
          logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('authToken');
            localStorage.removeItem('cart');
            window.location.href = 'index.html';
          });
        }
      }
    }
  }
});