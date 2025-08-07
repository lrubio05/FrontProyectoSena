const API_URL = 'http://localhost:4000/api/users';

// Referencias a los elementos del DOM
const loginForm = document.getElementById('login-form');
const messageDiv = document.getElementById('login-messages');

// Se añade un listener al formulario de login
loginForm.addEventListener('submit', async (event) => {
    // Previene el comportamiento por defecto del formulario
    event.preventDefault();

    // Objeto FormData para capturar los datos del formulario
    const formData = new FormData(loginForm);
    const userData = Object.fromEntries(formData.entries());

    try {
        // Llamada 'fetch' al endpoint de login
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });

        const result = await response.json();
        // Verificamos si la respuesta no es exitosa
        if (!response.ok) {
            // Error en la respuesta del servidor
            throw new Error(result.message || 'Error en el inicio de sesión.');
        }

        // Si la respuesta ES exitosa (200 OK)
        console.log('Login exitoso:', result);

        // Guardamos el token en el almacenamiento local del navegador
        localStorage.setItem('authToken', result.token);

        // Mostramos un mensaje de éxito y redirigimos
        messageDiv.textContent = '¡Bienvenido!';
        messageDiv.style.color = 'green';

        // Redirigimos al usuario a la página de usuarios después de 1 segundo
        window.setTimeout(() => {
            window.location.href = './usuarios.html';
        }, 1000);

    } catch (error) {
        // Si ocurre cualquier error, lo mostramos en el div de mensajes
        messageDiv.textContent = error.message;
        messageDiv.style.color = 'red';
        console.error('Error de login:', error);
    }
});