const API_URL = 'http://localhost:4000/api/oportunidades';
const API_URL_CANALES = 'http://localhost:4000/api/canales';

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const oportunidadForm = document.getElementById('oportunidad-form');
const viewOportunidadesButton = document.getElementById('myBtn');
const mainModal = document.getElementById('myModal');
const mainModalContent = mainModal.querySelector('.modal-content');

// --- MANEJADORES DE EVENTOS ---
viewOportunidadesButton.addEventListener('click', loadOportunidades);

oportunidadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(oportunidadForm);
    const oportunidadData = Object.fromEntries(formData.entries());
    const oportunidadId = oportunidadForm.dataset.editingId;

    const errors = validateOportunidadData(oportunidadData);
    if (errors.length > 0) {
        showModalMessage('Error de Validación', errors);
        return;
    }

    try {
        if (oportunidadId) {
            await updateOportunidad(oportunidadId, oportunidadData);
            showModalMessage('Éxito', ['Oportunidad actualizada correctamente.']);
        } else {
            await createOportunidad(oportunidadData);
            showModalMessage('Éxito', ['Oportunidad registrada correctamente.']);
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
        const response = await fetch(API_URL_CANALES);
        if (!response.ok) throw new Error('Error al cargar canales');
        const canales = await response.json();
        
        const selectCanal = document.querySelector('#id_canal');
        selectCanal.innerHTML = '<option value="" disabled selected>Seleccione un Canal</option>';
        
        canales.forEach(canal => {
            const option = document.createElement('option');
            option.value = canal.id;
            option.textContent = canal.nombre;
            selectCanal.appendChild(option);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadOportunidades() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Error al cargar oportunidades');
        const oportunidades = await response.json();

        let content = '';
        if (oportunidades.length === 0) {
            content = '<p>No hay oportunidades registradas.</p>';
        } else {
            oportunidades.forEach(oportunidad => {
                content += `
                    <p>
                        <button class="button_modal" onclick="prepareEditForm('${oportunidad.id}')">Editar</button>
                        <button class="button_modal" onclick="deleteOportunidad('${oportunidad.id}')">Eliminar</button>
                        ${oportunidad.nombre} (${oportunidad.pais})
                    </p>
                `;
            });
        }
        showModalMessage('Oportunidades Registradas', []);
        mainModalContent.insertAdjacentHTML('beforeend', content);
    } catch (error) {
        console.error('Error:', error);
    }
}

async function createOportunidad(oportunidadData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(oportunidadData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrar la oportunidad.');
    }
    return await response.json();
}

async function updateOportunidad(id, oportunidadData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(oportunidadData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar la oportunidad.');
    }
    return await response.json();
}

async function prepareEditForm(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Oportunidad no encontrada.');
        const oportunidad = await response.json();

        oportunidadForm.querySelector('#nombre').value = oportunidad.nombre;
        oportunidadForm.querySelector('#pais').value = oportunidad.pais;
        oportunidadForm.querySelector('#id_canal').value = oportunidad.id_canal;

        oportunidadForm.dataset.editingId = oportunidad.id;
        oportunidadForm.querySelector('.text_send').textContent = 'Actualizar';
        mainModal.style.display = "none";
    } catch (error) {
        console.error('Error al buscar oportunidad:', error);
    }
}

async function deleteOportunidad(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta oportunidad?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Error al eliminar');
        alert('Oportunidad eliminada exitosamente.');
        await loadOportunidades();
    } catch (error) {
        console.error('Error al eliminar oportunidad:', error);
    }
}

// --- FUNCIONES DE UTILIDAD ---
function validateOportunidadData(data) {
    const errors = [];
    if (!data.nombre || data.nombre.length < 2) {
        errors.push("El nombre ingresado no es válido.");
    }
    if (!data.pais || data.pais === "") {
        errors.push("Por favor ingrese un país.");
    }
    if (!data.id_canal || data.id_canal === "") {
        errors.push("Por favor seleccione un canal.");
    }
    return errors;
}

function resetForm() {
    oportunidadForm.reset();
    delete oportunidadForm.dataset.editingId;
    oportunidadForm.querySelector('.text_send').textContent = 'Registrar';
}

// Cargar canales cuando se carga la página
document.addEventListener('DOMContentLoaded', loadCanales);