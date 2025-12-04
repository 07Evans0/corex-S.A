document.addEventListener('DOMContentLoaded', function () {
  const cadastroForm = document.getElementById('cadastroForm');
  if (!cadastroForm) return;

  const nameInput = document.getElementById('nameInput');
  const emailInput = document.getElementById('emailInput');
  const passwordInput = document.getElementById('passwordInput');
  const confirmPasswordInput = document.getElementById('confirmPasswordInput');
  const messageDiv = document.getElementById('formMessage');
  const submitButton = cadastroForm.querySelector('button[type="submit"]');
  const buttonText = submitButton.querySelector('.button-text');
  const spinner = submitButton.querySelector('.spinner-border');

  cadastroForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    hideMessage();

    if (name === '' || email === '' || password === '' || confirmPassword === '') {
      showMessage('Por favor, preencha todos os campos.', 'error');
      return;
    }
    if (password.length < 8) {
      showMessage('A senha deve ter pelo menos 8 caracteres.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showMessage('As senhas não coincidem.', 'error');
      return;
    }

    buttonText.textContent = 'Cadastrando...';
    spinner.style.display = 'inline-block';
    submitButton.disabled = true;

    try {
      const response = await fetch('/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: name, email: email, password: password }),
      });

      const result = await response.json();

      if (!response.ok) {
        showMessage(result.message, 'error');
      } else {
        showMessage(result.message + ' Redirecionando...', 'success');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      }
    } catch (error) {
      showMessage('Erro de conexão. O servidor está rodando?', 'error');
    } finally {
      buttonText.textContent = 'Cadastrar';
      spinner.style.display = 'none';
      submitButton.disabled = false;
    }
  });

  function showMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = 'form-message text-center';
    messageDiv.classList.add(type);
  }

  function hideMessage() {
    messageDiv.textContent = '';
    messageDiv.className = 'form-message text-center';
  }
});
