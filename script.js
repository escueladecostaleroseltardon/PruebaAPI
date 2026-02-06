// URL de la API
const API_URL = 'https://script.google.com/macros/s/AKfycbwA4Pnex7P_fwStv-1lCzoWdeovFFtT8Go2IJLAu5vCRFuTjstoFV-Kv_mV8_ViBnMs0A/exec';

// Elementos del DOM
const userForm = document.getElementById('userForm');
const usersContainer = document.getElementById('usersContainer');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const refreshBtn = document.getElementById('refreshBtn');
const cancelBtn = document.getElementById('cancelBtn');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const notification = document.getElementById('notification');

// Variables de estado
let editingUserId = null;

// ============================================
// FUNCIONES DE API
// ============================================

// Obtener todos los usuarios
async function getUsers() {
    try {
        showLoading(true);
        hideError();

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                action: 'getUsers'
            })
        });

        const data = await response.json();

        if (data.success) {
            displayUsers(data.data);
        } else {
            showError('Error al cargar costaleros: ' + data.message);
        }
    } catch (error) {
        showError('Error de conexión: ' + error.message);
        console.error('Error:', error);
    } finally {
        showLoading(false);
    }
}

// Agregar usuario
async function addUser(userData) {
    try {
        showNotification('Agregando costalero...', 'info');

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                action: 'addUser',
                user: userData
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('✅ Costalero agregado correctamente', 'success');
            getUsers();
            resetForm();
        } else {
            showNotification('❌ Error: ' + data.message, 'error');
        }
    } catch (error) {
        showNotification('❌ Error de conexión', 'error');
        console.error('Error:', error);
    }
}

// Actualizar usuario
async function updateUser(id, userData) {
    try {
        showNotification('Actualizando costalero...', 'info');

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                action: 'updateUser',
                id: id,
                user: userData
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('✅ Costalero actualizado correctamente', 'success');
            getUsers();
            resetForm();
        } else {
            showNotification('❌ Error: ' + data.message, 'error');
        }
    } catch (error) {
        showNotification('❌ Error de conexión', 'error');
        console.error('Error:', error);
    }
}

// Eliminar usuario
async function deleteUser(id) {
    if (!confirm('¿Estás seguro de eliminar este costalero?')) {
        return;
    }

    try {
        showNotification('Eliminando costalero...', 'info');

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                action: 'deleteUser',
                id: id
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('✅ Costalero eliminado correctamente', 'success');
            getUsers();
        } else {
            showNotification('❌ Error: ' + data.message, 'error');
        }
    } catch (error) {
        showNotification('❌ Error de conexión', 'error');
        console.error('Error:', error);
    }
}

// ============================================
// FUNCIONES DE UI
// ============================================

// Mostrar usuarios en la interfaz
function displayUsers(users) {
    if (!users || users.length === 0) {
        usersContainer.innerHTML = `
            <div class="empty-state">
                <h3>📭 No hay usuarios</h3>
                <p>Agrega tu primer costalero usando el formulario de arriba</p>
            </div>
        `;
        return;
    }

    usersContainer.innerHTML = users.map(user => `
        <div class="user-card">
            <div class="user-info">
                <div class="user-field">
                    <strong>Nombre</strong>
                    <span>${user.nombre || '-'}</span>
                </div>
                <div class="user-field">
                    <strong>Altura</strong>
                    <span>${user.altura || '-'}</span>
                </div>
            </div>
            <div class="user-actions">
                <button class="btn btn-edit" onclick="editUser(${user.id}, '${escapeQuotes(user.nombre)}', '${user.altura}')">
                    ✏️ Editar
                </button>
                <button class="btn btn-delete" onclick="deleteUser(${user.id})">
                    🗑️ Eliminar
                </button>
            </div>
        </div>
    `).join('');
}

/* CAMPOS COMENTADOS - NO BORRAR
Versión original con todos los campos:
usersContainer.innerHTML = users.map(user => `
    <div class="user-card">
        <div class="user-info">
            <div class="user-field">
                <strong>ID</strong>
                <span>${user.id}</span>
            </div>
            <div class="user-field">
                <strong>Nombre</strong>
                <span>${user.nombre || '-'}</span>
            </div>
            <div class="user-field">
                <strong>Altura</strong>
                <span>${user.altura || '-'}</span>
            </div>
            <div class="user-field">
                <strong>Cuadrilla</strong>
                <span>${user.cuadrilla || '-'}</span>
            </div>
            <div class="user-field">
                <strong>Trabajadera</strong>
                <span>${user.trabajadera || '-'}</span>
            </div>
            <div class="user-field">
                <strong>Posición</strong>
                <span>${user.posicion || '-'}</span>
            </div>
        </div>
        <div class="user-actions">
            <button class="btn btn-edit" onclick="editUser(${user.id}, '${escapeQuotes(user.nombre)}', '${user.altura}', '${user.cuadrilla}', '${user.trabajadera}', '${user.posicion}')">
                ✏️ Editar
            </button>
            <button class="btn btn-delete" onclick="deleteUser(${user.id})">
                🗑️ Eliminar
            </button>
        </div>
    </div>
`).join('');
*/

// Cargar datos de usuario en el formulario para editar
function editUser(id, nombre, altura) {
    editingUserId = id;
    
    document.getElementById('userId').value = id;
    document.getElementById('nombre').value = nombre;
    document.getElementById('altura').value = altura;
    
    // CAMPOS COMENTADOS - NO BORRAR
    // document.getElementById('cuadrilla').value = cuadrilla;
    // document.getElementById('trabajadera').value = trabajadera;
    // document.getElementById('posicion').value = posicion;
    
    btnText.textContent = 'Actualizar Costalero';
    cancelBtn.style.display = 'block';
    
    // Scroll al formulario
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

/* FUNCIÓN ORIGINAL CON TODOS LOS CAMPOS - NO BORRAR
function editUser(id, nombre, altura, cuadrilla, trabajadera, posicion) {
    editingUserId = id;
    
    document.getElementById('userId').value = id;
    document.getElementById('nombre').value = nombre;
    document.getElementById('altura').value = altura;
    document.getElementById('cuadrilla').value = cuadrilla;
    document.getElementById('trabajadera').value = trabajadera;
    document.getElementById('posicion').value = posicion;
    
    btnText.textContent = 'Actualizar Usuario';
    cancelBtn.style.display = 'block';
    
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}
*/

// Resetear formulario
function resetForm() {
    editingUserId = null;
    userForm.reset();
    document.getElementById('userId').value = '';
    btnText.textContent = 'Agregar Usuario';
    cancelBtn.style.display = 'none';
}

// Mostrar/ocultar loading
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
    usersContainer.style.display = show ? 'none' : 'block';
}

// Mostrar error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Ocultar error
function hideError() {
    errorMessage.style.display = 'none';
}

// Mostrar notificación
function showNotification(message, type = 'info') {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    
    // Mostrar
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Escapar comillas para evitar errores en onclick
function escapeQuotes(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// ============================================
// EVENT LISTENERS
// ============================================

// Submit del formulario
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        nombre: document.getElementById('nombre').value,
        altura: document.getElementById('altura').value
        // CAMPOS COMENTADOS - NO BORRAR
        // cuadrilla: document.getElementById('cuadrilla').value,
        // trabajadera: document.getElementById('trabajadera').value,
        // posicion: document.getElementById('posicion').value
    };
    
    if (editingUserId) {
        // Actualizar
        await updateUser(editingUserId, userData);
    } else {
        // Agregar nuevo
        await addUser(userData);
    }
});

/* VERSIÓN ORIGINAL CON TODOS LOS CAMPOS - NO BORRAR
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        nombre: document.getElementById('nombre').value,
        altura: document.getElementById('altura').value,
        cuadrilla: document.getElementById('cuadrilla').value,
        trabajadera: document.getElementById('trabajadera').value,
        posicion: document.getElementById('posicion').value
    };
    
    if (editingUserId) {
        await updateUser(editingUserId, userData);
    } else {
        await addUser(userData);
    }
});
*/

// Botón cancelar
cancelBtn.addEventListener('click', resetForm);

// Botón refresh
refreshBtn.addEventListener('click', getUsers);

// ============================================
// INICIALIZACIÓN
// ============================================

// Cargar usuarios al iniciar
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Aplicación iniciada');
    console.log('📡 API URL:', API_URL);
    getUsers();
});
