// 1. DEFINIZIONE DELLE VARIABILI
let allPosts = [];
let allUsers = {};
let currentPage = 1;

const userFilter = document.getElementById('userfilter');       
const pageSelect = document.getElementById('select-page');      
const postList = document.getElementById('post-list');          
const paginationControls = document.getElementById('page-filter'); 
const modal = document.querySelector('.items');                 
const modalBody = document.querySelector('.contentsBody');      

// 2. INIZIALIZZAZIONE DATI
async function post() {
    try {
        const [userRes, postsRes] = await Promise.all([
            fetch('https://jsonplaceholder.typicode.com/users'),
            fetch('https://jsonplaceholder.typicode.com/posts')
        ]);

        const userData = await userRes.json();
        allPosts = await postsRes.json();

        
        userData.forEach(user => {
            allUsers[user.id] = user.name;
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.name;
            userFilter.appendChild(option);
        });

        render(); // 
    } catch (error) {
        console.error("Errore nel caricamento dei dati:", error);
        postList.innerHTML = "<p>Errore nel caricamento del blog.</p>";
    }
}

// 3. LOGICA DI RENDERING 
function render() {
    const selectedUserId = userFilter.value;
    const itemsPerPage = parseInt(pageSelect.value);

    // Filtro per utente
    let filteredPosts = selectedUserId 
        ? allPosts.filter(post => post.userId == selectedUserId) 
        : allPosts;

    // Calcolo paginazione
    const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;

    const start = (currentPage - 1) * itemsPerPage;
    const paginatedPosts = filteredPosts.slice(start, start + itemsPerPage);

    // Generazione HTML dei post
    postList.innerHTML = paginatedPosts.map(post => `
        <div class="post-card" onclick="openDetails(${post.id})">
            <h3>${post.title}</h3>
            <p class="author">Autore: ${allUsers[post.userId] || 'Sconosciuto'}</p>
            <p class="preview">${post.body.substring(0, 20)}...</p>
        </div>
    `).join('');

    renderPagination(totalPages);
}

// 4. RENDERING BOTTONI PAGINAZIONE
function renderPagination(totalPages) {
    paginationControls.innerHTML = `
        <button onclick="changePage(-1)" ${currentPage === 1 ? 'disabled' : ''}>Indietro</button>
        <span>Pagina ${currentPage} di ${totalPages || 1}</span>
        <button onclick="changePage(1)" ${currentPage >= totalPages ? 'disabled' : ''}>Avanti</button>
    `;
}

// 5. DETTAGLIO POST E COMMENTI (Modale)
async function openDetails(postId) {
    modal.style.display = 'flex'; // Assicurati che nel CSS .items sia display: none inizialmente
    modalBody.innerHTML = '<p>Caricamento contenuti...</p>';

    try {
        const [postRes, commentsRes] = await Promise.all([
            fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`),
            fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`)
        ]);

        const post = await postRes.json();
        const comments = await commentsRes.json();

        modalBody.innerHTML = `
            <h2 style="margin-top:0">${post.title}</h2>
            <p style="margin-bottom:20px">${post.body}</p>
            <hr>
            <h3>Commenti (${comments.length})</h3>
            <div class="comments-list">
                ${comments.map(c => `
                    <div style="background:#f4f4f4; padding:10px; margin-bottom:10px; border-radius:4px;">
                        <small><strong>${c.email}</strong></small>
                        <p style="margin:5px 0 0 0; font-size:0.9rem;">${c.body}</p>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        modalBody.innerHTML = '<p>Errore nel caricamento dei dettagli.</p>';
    }
}

// 6. FUNZIONI DI SUPPORTO
function closeContents() {
    modal.style.display = 'none';
}

function changePage(step) {
    currentPage += step;
    render();
}

// Event Listeners per i cambiamenti dei filtri
userFilter.addEventListener('change', () => {
    currentPage = 1;
    render();
});

pageSelect.addEventListener('change', () => {
    currentPage = 1;
    render();
});

// Avvio del progetto
post();