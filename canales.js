// archivo: canales.js

const API_URL = 'http://localhost:4000/api/canales';

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const canalForm = document.getElementById('canal-form');
const viewCanalesButton = document.getElementById('myBtn');
const mainModal = document.getElementById('myModal');
const mainModalContent = mainModal.querySelector('.modal-content');

// --- MANEJADORES DE EVENTOS ---

viewCanalesButton.addEventListener('click', loadCanales);

canalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(canalForm);
    const canalData = Object.fromEntries(formData.entries());
    const canalId = canalForm.dataset.editingId;

    const errors = validateCanalData(canalData, !!canalId);
    if (errors.length > 0) {
        showModalMessage('Error de Validación', errors);
        return;
    }

    try {
        if (canalId) {
            await updateCanal(canalId, canalData);
            showModalMessage('Éxito', ['Canal actualizado correctamente.']);
        } else {
            await createCanal(canalData);
            showModalMessage('Éxito', ['Canal registrado correctamente.']);
        }
        resetForm();
    } catch (error) {
        showModalMessage('Error de Servidor', [error.message]);
        console.error('Error en el formulario:', error);
    }
});

// --- FUNCIONES PARA MANEJAR EL MODAL ---

function showModalMessage(title, messages = []) {
    mainModalContent.innerHTML = `<span class="close">&times;</span><h2>${title}</h2>`;
    messages.forEach(msg => {
        const p = document.createElement('p');
        p.textContent = msg;
        mainModalContent.appendChild(p);
    });
    mainModalContent.querySelector('.close').onclick = () => { mainModal.style.display = 'none'; };
    mainModal.style.display = 'block';
}

// --- FUNCIONES ASÍNCRONAS CON LA API (CRUD) ---

async function loadCanales() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Error al cargar canales');
        const canales = await response.json();

        let content = '';
        if (canales.length === 0) {
            content = '<p>No hay canales registrados.</p>';
        } else {
            canales.forEach(canal => {
                content += `
                    <p>
                        <button class="button_modal" onclick="prepareEditForm('${canal.id}')">Editar</button>
                        <button class="button_modal" onclick="deleteCanal('${canal.id}')">Eliminar</button>
                        ${canal.nombre} (${canal.comercial}, ${canal.pais})
                    </p>
                `;
            });
        }
        showModalMessage('Canales Registrados', []);
        mainModalContent.insertAdjacentHTML('beforeend', content);
    } catch (error) {
        console.error('Error:', error);
    }
}

async function createCanal(canalData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(canalData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrar el canal.');
    }
    return await response.json();
}

async function updateCanal(id, canalData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(canalData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar el canal.');
    }
    return await response.json();
}

async function prepareEditForm(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Canal no encontrado.');
        const canal = await response.json();

        canalForm.querySelector('#nombre').value = canal.nombre;
        canalForm.querySelector('#comercial').value = canal.comercial;
        canalForm.querySelector('#pais').value = canal.pais;

        canalForm.dataset.editingId = canal.id;
        canalForm.querySelector('.text_send').textContent = 'Actualizar';
        mainModal.style.display = "none";
    } catch (error) {
        console.error('Error al buscar canal:', error);
    }
}

async function deleteCanal(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este canal?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Error al eliminar');
        alert('Canal eliminado exitosamente.');
        await loadCanales();
    } catch (error) {
        console.error('Error al eliminar canal:', error);
    }
}

// FUNCIONES DE UTILIDAD

function validateCanalData(data) {
    console.log("Validando datos del canal:", data.nombre, data.comercial, data.pais);
    const errors = [];
    if (!data.nombre || data.nombre.length < 2) {
        errors.push("El nombre ingresado no es válido.");
    }
    if (!data.comercial || data.comercial === "") {
        errors.push("Por favor seleccione un comercial.");
    }
    if (!data.pais || data.pais === "") {
        errors.push("Por favor seleccione un país.");
    }
    return errors;
}

function resetForm() {
    canalForm.reset();
    delete canalForm.dataset.editingId;
    canalForm.querySelector('.text_send').textContent = 'Registrar';
}