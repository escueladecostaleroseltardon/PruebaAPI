// Elementos del DOM
const fetchButton = document.getElementById('fetchButton');
const loading = document.getElementById('loading');
const result = document.getElementById('result');
const resultContent = document.getElementById('resultContent');
const error = document.getElementById('error');
const errorContent = document.getElementById('errorContent');

// URL de la API
const API_URL = 'https://script.google.com/macros/s/AKfycbzE68HzH7n1UfIlGgHpB7yHzwNr3fgPQDX-BeXVPpmeUfTIswL53_bezSnAQGExyZN8Dg/exec';

// Función para ocultar todos los mensajes
function hideAllMessages() {
    loading.classList.add('hidden');
    result.classList.add('hidden');
    error.classList.add('hidden');
}

// Función para realizar la petición
async function fetchData() {
    hideAllMessages();
    loading.classList.remove('hidden');
    fetchButton.disabled = true;
    
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Mostrar resultado
        loading.classList.add('hidden');
        result.classList.remove('hidden');
        resultContent.textContent = JSON.stringify(data, null, 2);
        
    } catch (err) {
        // Mostrar error
        loading.classList.add('hidden');
        error.classList.remove('hidden');
        errorContent.textContent = err.message;
        console.error('Error en la petición:', err);
    } finally {
        fetchButton.disabled = false;
    }
}

// Event listener para el botón
fetchButton.addEventListener('click', fetchData);