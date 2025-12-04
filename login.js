document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const emailInput = document.getElementById('emailInput');
    const passwordInput = document.getElementById('passwordInput');
    const messageDiv = document.getElementById('formMessage');
    const submitButton = loginForm.querySelector('button[type="submit"]');
    const buttonText = submitButton.querySelector('.button-text');
    const spinner = submitButton.querySelector('.spinner-border');

    const setButtonLoading = (isLoading) => {
        spinner.style.display = isLoading ? 'inline-block' : 'none';
        submitButton.disabled = isLoading;
        buttonText.textContent = isLoading ? 'Entrando...' : 'Entrar';
    };

    const showMessage = (message, type) => {
        messageDiv.textContent = message;
        messageDiv.className = 'form-message mb-3 text-center';
        if (type === 'error') messageDiv.classList.add('text-danger', 'fw-bold');
        if (type === 'success') messageDiv.classList.add('text-success', 'fw-bold');
    };

    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        showMessage('', null);

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (email === '' || password === '') {
            return showMessage('Por favor, preencha todos os campos.', 'error');
        }

        setButtonLoading(true);

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json();

            if (!response.ok) {
                showMessage(result.message, 'error');
            } else {
                showMessage(result.message + ' Redirecionando...', 'success');
                // Salva o token JWT no localStorage
                localStorage.setItem('authToken', result.token);

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        } catch (error) {
            showMessage('Erro de conexão. Verifique se o servidor está rodando.', 'error');
        } finally {
            setButtonLoading(false);
        }
    });
});