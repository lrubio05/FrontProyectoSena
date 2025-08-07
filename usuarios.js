// URL base de nuestra API de Node.js
const API_URL = 'http://localhost:4000/api/users';

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const userForm = document.getElementById('user-form');
const messageDiv = document.getElementById('form-messages');
const usersTableBody = document.getElementById('users-table-body');
const viewUsersButton = document.getElementById('myBtn');
const modal = document.getElementById('myModal');

// --- MANEJADORES DE EVENTOS ---

// Cargar usuarios cuando se presiona el botón "Ver Usuarios"
viewUsersButton.addEventListener('click', loadUsers);

// Manejador de eventos principal para el formulario
userForm.addEventListener('submit', async (event) => {
    console.log("1. Evento 'submit' del formulario detectado.");
    event.preventDefault();

    const formData = new FormData(userForm);
    const userData = Object.fromEntries(formData.entries());
    const userId = userForm.dataset.editingId;

    const errors = validateUserData(userData, !!userId);
    if (errors.length > 0) {
        const modal = document.getElementById('myModal');
        const modalContent = modal.querySelector('.modal-content');
        modalContent.innerHTML = '<span class="close">&times;</span><h2>Error!</h2>';
        errors.forEach(error => {
            const errorElement = document.createElement('p');
            errorElement.textContent = error;
            modalContent.appendChild(errorElement);
        });
        modal.style.display = "block";
        modalContent.querySelector(".close").onclick = () => { modal.style.display = "none"; };
        console.error('Errores de validación:', errors);
        clearMessage();
        return;
    }
    clearMessage();

    try {
        let successMessage = '';
        if (userId) {
            console.log("3. Llamando a updateUser...");
            await updateUser(userId, userData);
            const modal = document.getElementById('myModal');
            const modalContent = modal.querySelector('.modal-content');
            modalContent.innerHTML = '<span class="close">&times;</span><h2>Usuario actualizado exitosamente!</h2>';
            modal.style.display = "block";
            modalContent.querySelector(".close").onclick = () => { modal.style.display = "none"; };
            clearMessage();
            return;
        } else {
            console.log("3. Llamando a createUser...");
            await createUser(userData);
            const modal = document.getElementById('myModal');
            const modalContent = modal.querySelector('.modal-content');
            modalContent.innerHTML = '<span class="close">&times;</span><h2>Usuario registrado exitosamente!</h2>';
            modal.style.display = "block";
            modalContent.querySelector(".close").onclick = () => { modal.style.display = "none"; };
            clearMessage();
        }
        resetForm(); // Limpieza del formulario
        showMessage(successMessage, 'green'); // Mensaje de éxito
    } catch (error) {
        showMessage(error.message, 'red');
        console.error('Error en el formulario:', error);
    }
});

// --- FUNCIONES ASÍNCRONAS PARA INTERACTUAR CON LA API (CRUD) ---
async function loadUsers() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Error al cargar usuarios');
        const users = await response.json();

        const modal = document.getElementById('myModal');
        const modalContent = modal.querySelector('.modal-content');
        modalContent.innerHTML = '<span class="close">&times;</span><h2>Usuarios Registrados</h2>';

        // Comprobamos si el array de usuarios está vacío
        if (users.length === 0) {
            // Si no hay usuarios, añadimos un mensaje
            const noUsersMessage = document.createElement('p');
            noUsersMessage.textContent = 'No hay usuarios registrados.';
            modalContent.appendChild(noUsersMessage);
        } else {
            // Si hay usuarios, los mostramos como antes
            users.forEach(user => {
                const userElement = document.createElement('p');
                userElement.innerHTML = `
                    <button class="button_modal" onclick="prepareEditForm('${user.id}')">Editar</button>
                    <button class="button_modal" onclick="deleteUser('${user.id}')">Eliminar</button>
                    ${user.nombre} (${user.username})
                `;
                modalContent.appendChild(userElement);
            });
        }
        modalContent.querySelector(".close").onclick = () => { modal.style.display = "none"; };
        modal.style.display = "block";
    } catch (error) {
        console.error('Error:', error);
    }
}

async function createUser(userData) {
    const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrar el usuario.');
    }
    return await response.json();
}

async function updateUser(id, userData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar el usuario.');
    }
    return await response.json();
}

async function prepareEditForm(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Usuario no encontrado.');
        const user = await response.json();

        userForm.querySelector('#nombre').value = user.nombre;
        userForm.querySelector('#correo').value = user.correo;
        userForm.querySelector('#username').value = user.username;
        userForm.querySelector('#rol').value = user.rol;
        userForm.querySelector('#area').value = user.area;
        userForm.querySelector('#password').value = '';

        userForm.dataset.editingId = user.id;
        userForm.querySelector('.text_send').textContent = 'Actualizar';
        modal.style.display = "none";
    } catch (error) {
        console.error('Error al buscar usuario:', error);
    }
}

async function deleteUser(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Error al eliminar');
        alert('Usuario eliminado exitosamente.');
        await loadUsers();
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
    }
}
// --- FUNCIONES DE UTILIDAD ---
function validateUserData(data, isEditing = false) {
    const errors = [];
    const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!data.nombre || data.nombre.length < 2 || !soloLetras.test(data.nombre)) {
        errors.push("El nombre ingresado no es válido.");
    }
    if (!data.correo || !correoValido.test(data.correo)) {
        errors.push("El correo electrónico no tiene un formato válido.");
    }
    if (!data.username || data.username.length < 4) {
        errors.push("El nombre de usuario debe tener al menos 4 caracteres.");
    }

    // La contraseña solo es obligatoria si estamos creando un usuario,
    // o si el campo no está vacío al editar.
    if (!isEditing && (!data.password || data.password.length < 6)) {
        errors.push("La contraseña debe tener al menos 6 caracteres.");
    }
    if (isEditing && data.password && data.password.length < 6) {
        errors.push("La contraseña debe tener al menos 6 caracteres.");
    }
    if (!data.rol || data.rol === "") {
        errors.push("Por favor seleccione un rol.");
    }
    if (!data.area || data.area === "") {
        errors.push("Por favor seleccione un área.");
    }
    return errors;
}

function resetForm() {
    userForm.reset();
    delete userForm.dataset.editingId;
    userForm.querySelector('.text_send').textContent = 'Registrar';
    clearMessage();
}

function showMessage(message, color = 'black') {
    messageDiv.innerHTML = message;
    messageDiv.style.color = color;
}

function clearMessage() {
    messageDiv.innerHTML = '';
}