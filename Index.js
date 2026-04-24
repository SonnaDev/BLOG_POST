// 1. DEFINIZIONE DELLE VARIABILI (DOM e Stato)
let allPosts = [];
let allUsers = {};
let currentPage = 1;


const userFilter = document.getElementById('userfilter');
const pageSelect = document.getElementById('select-page');
const postList = document.getElementById('post-list');
const paginationControls = document.getElementById('page-filter');

// Riferimenti Modale
const modal = document.querySelector('.items');
const modalBody = document.querySelector('.contentsBody');

// Riferimenti Ricerca e Loader
const searchEl = document.getElementById('search-el');
const searchBtn = document.getElementById('search-btn');
const getStatus = document.getElementById('search-status');
const loader = document.getElementById('loader');

// 2. INIZIALIZZAZIONE DATI (Caricamento Post e Utenti)
async function initApp() {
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

        render(); 
    } catch (error) {
        console.error("Errore nel caricamento:", error);
        postList.innerHTML = "<p>Impossibile caricare i post. Riprova più tardi.</p>";
    }
}

// 3. LOGICA DI RICERCA
async function handleSearch() {
    const query = searchEl.value.trim();

    
    getStatus.innerHTML = '';

    
    if (query === "") {
        getStatus.innerHTML = "<p style='color:red'>Il campo di ricerca è obbligatorio.</p>";
        return;
    }
    if (query.length < 3) {
        getStatus.innerHTML = "<p style='color:red'>Inserire almeno 3 caratteri.</p>";
        return;
    }

    
    postList.innerHTML = ''; 
    loader.style.display = 'block';
    searchBtn.disabled = true;

    try {
        // Simulazione ritardo Backend (1000ms - 4000ms)
        const delay = Math.floor(Math.random() * 3001) + 1000;
        await new Promise(resolve => setTimeout(resolve, delay));

        
        const randomFail = Math.floor(Math.random() * 10) + 1;
        if (randomFail === 1) {
            throw new Error("SERVER_ERROR");
        }

        // Filtro logico sui dati caricati (Titolo o Body)
        const filtered = allPosts.filter(p =>
            p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.body.toLowerCase().includes(query.toLowerCase())
        );

        if (filtered.length === 0) {
            getStatus.innerHTML = "<p>Nessun risultato trovato per questa ricerca.</p>";
        } else {
            displayResults(filtered); 
        }

    } catch (error) {
        if (error.message === "SERVER_ERROR") {
            getStatus.innerHTML = `
                <p style='color:red'>Errore temporaneo del server (500).</p>
                <button onclick="handleSearch()">Riprova</button>
            `;
        }
    } finally {
        loader.style.display = 'none';
        searchBtn.disabled = false;
    }
}

// 4. LOGICA DI RENDERING
function render() {
    const selectedUserId = userFilter.value;
    const itemsPerPage = parseInt(pageSelect.value);

    let filteredPosts = selectedUserId 
        ? allPosts.filter(post => post.userId == selectedUserId) 
        : allPosts;

    const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;

    const start = (currentPage - 1) * itemsPerPage;
    const paginatedPosts = filteredPosts.slice(start, start + itemsPerPage);

    displayResults(paginatedPosts);
    renderPagination(totalPages);
}


function displayResults(posts) {
    postList.innerHTML = posts.map(p => `
        <div class="post-card" onclick="openDetails(${p.id})">
            <h3>${p.title}</h3>
            <p class="author">Autore: ${allUsers[p.userId] || 'Sconosciuto'}</p>
            <p class="preview">${p.body.substring(0, 20)}...</p>
        </div>
    `).join('');
}

// 5. RENDERING CONTROLLI PAGINAZIONE
function renderPagination(totalPages) {
    paginationControls.innerHTML = `
        <button onclick="changePage(-1)" ${currentPage === 1 ? 'disabled' : ''}>Indietro</button>
        <span>Pagina ${currentPage} di ${totalPages || 1}</span>
        <button onclick="changePage(1)" ${currentPage >= totalPages ? 'disabled' : ''}>Avanti</button>
    `;
}

// 6. DETTAGLIO POST E COMMENTI
async function openDetails(postId) {
    modal.style.display = 'flex';
    modalBody.innerHTML = '<p>Caricamento contenuti...</p>';

    try {
        const [postRes, commentsRes] = await Promise.all([
            fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`),
            fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`)
        ]);

        const post = await postRes.json();
        const comments = await commentsRes.json();

        modalBody.innerHTML = `
            <h2>${post.title}</h2>
            <p>${post.body}</p>
            <hr>
            <h3>Commenti (${comments.length})</h3>
            ${comments.map(c => `
                <div class="comment">
                    <strong>${c.email}</strong>
                    <p>${c.body}</p>
                </div>
            `).join('')}
        `;
    } catch (error) {
        modalBody.innerHTML = '<p>Errore nel caricamento dei dettagli.</p>';
    }
}

// 7. FUNZIONI DI  LISTENERS
function closeContents() { modal.style.display = 'none'; }

function changePage(step) {
    currentPage += step;
    render();
}

userFilter.addEventListener('change', () => {
    currentPage = 1;
    render();
});

pageSelect.addEventListener('change', () => {
    currentPage = 1;
    render();
});

searchBtn.addEventListener('click', handleSearch);

// Avvio applicazione
initApp();