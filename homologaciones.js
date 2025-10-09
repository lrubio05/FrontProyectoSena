const API_URL = 'http://localhost:4000/api/homologaciones';
const API_URL_REC = 'http://localhost:4000/api/oportunidades';
const API_URL_EVENT = 'http://localhost:4000/api/eventos';

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const homologacionForm = document.querySelector('form');
const viewHomologacionesButton = document.getElementById('myBtn');
const mainModal = document.getElementById('myModal');
const mainModalContent = mainModal.querySelector('.modal-content');
const modalEvento = document.getElementById('myModalev');
const saveeventButton = document.getElementById('save');


// --- MANEJADORES DE EVENTOS ---
viewHomologacionesButton.addEventListener('click', loadHomologaciones);
saveeventButton.addEventListener('click', saveEvent);

homologacionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(homologacionForm);
    const homologacionData = Object.fromEntries(formData.entries());
    const homologacionId = homologacionForm.dataset.editingId;

    const errors = validateHomologacionData(homologacionData, !!homologacionId);
    if (errors.length > 0) {
        showModalMessage('Error de Validación', errors);
        return;
    }

    try {
        if (homologacionId) {
            await updateHomologacion(homologacionId, homologacionData);
            showModalMessage('Éxito', ['Homologación actualizada correctamente.']);
        } else {
            await createHomologacion(homologacionData);
            showModalMessage('Éxito', ['Homologación registrada correctamente.']);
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
    mainModalContent.querySelector('.close').onclick = () => { 
        mainModal.style.display = 'none';
        modalEvento.style.display = 'none';
    };
    mainModal.style.display = 'block';
}

// --- FUNCIONES ASÍNCRONAS CON LA API (CRUD) ---
async function loadHomologaciones() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Error al cargar homologaciones');
        const homologaciones = await response.json();

        let content = '';
        if (homologaciones.length === 0) {
            content = '<p>No hay homologaciones registradas.</p>';
        } else {
            homologaciones.forEach(homologacion => {
                content += `
                    <p>
                        <button class="button_modal" onclick="prepareEditForm('${homologacion.id}')">Editar</button>
                        <button class="button_modal" onclick="showEventoModal('${homologacion.id}')">Evento</button>
                        ${homologacion.nombreHomol}
                    </p>
                `;
            });
        }
        showModalMessage('Homologaciones Registradas', []);
        mainModalContent.insertAdjacentHTML('beforeend', content);
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadOportunidades() {
    try {
        const response = await fetch(API_URL_REC);
        if (!response.ok) throw new Error('Error al cargar oportunidades');
        const oportunidades = await response.json();

        const selectOportunidad = document.querySelector('.input_oport select');
        // Clear existing options except the first default one
        selectOportunidad.innerHTML = '<option value="" disabled selected>Seleccione la Oportunidad</option>';

        if (oportunidades.length === 0) {
            const option = document.createElement('option');
            option.text = 'No hay oportunidades disponibles';
            option.disabled = true;
            selectOportunidad.add(option);
        } else {
            oportunidades.forEach(oportunidad => {
                const option = document.createElement('option');
                option.value = oportunidad.id;
                option.text = oportunidad.nombre;
                selectOportunidad.add(option);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function createHomologacion(homologacionData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(homologacionData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrar la homologación.');
    }
    return await response.json();
}

async function updateHomologacion(id, homologacionData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(homologacionData)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar la homologación.');
    }
    return await response.json();
}

async function prepareEditForm(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Homologación no encontrada.');
        const homologacion = await response.json();

        homologacionForm.querySelector('input[type="text"]').value = homologacion.nombreHomol;
        homologacionForm.querySelector('select').value = homologacion.id_oportunidad || '';

        homologacionForm.dataset.editingId = homologacion.id;
        homologacionForm.querySelector('.text_send').textContent = 'Actualizar';
        mainModal.style.display = "none";
    } catch (error) {
        console.error('Error al buscar homologación:', error);
    }
}

async function saveEvent() {
    try {
        // Tomar los valores del formulario
        const detalle = document.querySelector('textarea[name="detalle_evento"]').value;
        const id_homol = document.getElementById('save').dataset.homologacionId;

        // Validar entradas
        if (!detalle || detalle.trim() === '') {
            alert('Por favor ingrese un detalle para el evento');
            return;
        }

        // Crear objeto de datos del evento
        const eventData = {
            detalle: detalle,
            id_homol: parseInt(id_homol)
        };

        // Enviar datos a la API
        const response = await fetch(API_URL_EVENT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });

        if (!response.ok) {
            throw new Error('Error al guardar el evento');
        }

        // Limpiar textarea y cerrar modal al guardar exitosamente
        document.querySelector('textarea[name="detalle_evento"]').value = '';
        modalEvento.style.display = "none";
        mainModal.style.display = "block";
        
        alert('Evento guardado exitosamente');

    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el evento: ' + error.message);
    }
}


// --- FUNCIONES DE UTILIDAD ---
function validateHomologacionData(data) {
    const errors = [];
    if (!data.nombreHomol || data.nombreHomol.length < 2) {
        errors.push("El nombre de la marca no es válido.");
    }
    if (!data.id_oportunidad) {
        errors.push("Por favor seleccione una oportunidad.");
    }
    return errors;
}

function resetForm() {
    homologacionForm.reset();
    delete homologacionForm.dataset.editingId;
    homologacionForm.querySelector('.text_send').textContent = 'Registrar';
}

function showEventoModal(homologacionId) {
    modalEvento.style.display = "block";
    mainModal.style.display = "none";

    // Agregar el homologacionId al atributo de datos del botón de guardar
    document.getElementById('save').dataset.homologacionId = homologacionId;
}

document.addEventListener('DOMContentLoaded', loadOportunidades);