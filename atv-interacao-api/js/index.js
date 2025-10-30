        // Configuração da API
        const API_BASE_URL = 'https://jsonplaceholder.typicode.com';
        let currentPage = 1;
        const postsPerPage = 10;
        let allPosts = [];

        const postsContainer = document.getElementById('posts-container');
        const loadingDiv = document.getElementById('loading');
        const alertContainer = document.getElementById('alert-container');
        const formCriar = document.getElementById('form-criar');
        const formBuscar = document.getElementById('form-buscar');
        const formAtualizar = document.getElementById('form-atualizar');
        const btnAnterior = document.getElementById('btn-anterior');
        const btnProxima = document.getElementById('btn-proxima');

        const handleHttpError = (status, context = '') => {
            const errorMessages = {
                400: 'Requisição inválida. Verifique os dados enviados.',
                401: 'Não autorizado. Credenciais inválidas ou ausentes.',
                403: 'Acesso negado. Você não tem permissão para esta ação.',
                404: 'Recurso não encontrado. O post pode não existir.',
                500: 'Erro interno do servidor. Tente novamente mais tarde.',
                503: 'Serviço temporariamente indisponível.'
            };

            const message = errorMessages[status] || `Erro ${status}: Falha na operação.`;
            const fullMessage = context ? `${context}: ${message}` : message;
            
            console.error(`[HTTP ${status}] ${context || 'Erro'}`);
            showAlert(fullMessage, 'error');
            
            return fullMessage;
        };

        const validateInput = (titulo, corpo) => {
            if (!titulo || titulo.trim().length === 0) {
                showAlert('O título é obrigatório.', 'error');
                return false;
            }
            if (!corpo || corpo.trim().length === 0) {
                showAlert('O conteúdo é obrigatório.', 'error');
                return false;
            }
            if (titulo.length > 100) {
                showAlert('O título deve ter no máximo 100 caracteres.', 'error');
                return false;
            }
            if (corpo.length > 500) {
                showAlert('O conteúdo deve ter no máximo 500 caracteres.', 'error');
                return false;
            }
            return true;
        };

        const sanitizeHTML = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };

        const showAlert = (message, type = 'info') => {
            const alert = document.createElement('div');
            alert.className = `alert alert-${type}`;
            alert.textContent = message;
            alertContainer.innerHTML = '';
            alertContainer.appendChild(alert);
            
            setTimeout(() => {
                alert.remove();
            }, 5000);
        };

        const updateStats = () => {
            document.getElementById('total-posts').textContent = allPosts.length;
            document.getElementById('posts-exibidos').textContent = Math.min(postsPerPage, allPosts.length - (currentPage - 1) * postsPerPage);
            document.getElementById('pagina-atual').textContent = currentPage;
        };

        const fetchPosts = async () => {
            loadingDiv.style.display = 'block';
            postsContainer.innerHTML = '';

            try {
                const response = await fetch(`${API_BASE_URL}/posts`);
                
                if (!response.ok) {
                    handleHttpError(response.status, 'Erro ao buscar posts');
                    return;
                }

                const data = await response.json();
                
                if (!Array.isArray(data)) {
                    console.error('Resposta da API em formato inválido');
                    showAlert('Erro ao processar dados do servidor.', 'error');
                    return;
                }

                allPosts = data;
                displayPosts();
                updateStats();
                showAlert('Posts carregados com sucesso!', 'success');

            } catch (error) {
                console.error('[Erro de Rede] Falha na conexão:', error.message);
                showAlert('Erro de conexão. Verifique sua internet.', 'error');
            } finally {
                loadingDiv.style.display = 'none';
            }
        };

        const displayPosts = () => {
            const startIndex = (currentPage - 1) * postsPerPage;
            const endIndex = startIndex + postsPerPage;
            const postsToShow = allPosts.slice(startIndex, endIndex);

            postsContainer.innerHTML = '';

            postsToShow.forEach(post => {
                const postCard = document.createElement('div');
                postCard.className = 'post-card';
                postCard.innerHTML = `
                    <div class="post-header">
                        <span class="post-id">Post #${post.id}</span>
                        <span class="user-id">User #${post.userId}</span>
                    </div>
                    <h3 class="post-title">${sanitizeHTML(post.title)}</h3>
                    <p class="post-body">${sanitizeHTML(post.body)}</p>
                    <div class="post-actions">
                        <button class="btn-warning" onclick="editPost(${post.id})">✏️ Editar</button>
                        <button class="btn-danger" onclick="deletePost(${post.id})">🗑️ Excluir</button>
                    </div>
                `;
                postsContainer.appendChild(postCard);
            });

            btnAnterior.disabled = currentPage === 1;
            btnProxima.disabled = endIndex >= allPosts.length;
        };

        formCriar.addEventListener('submit', async (e) => {
            e.preventDefault();

            const userId = document.getElementById('user-id').value;
            const titulo = document.getElementById('titulo').value.trim();
            const corpo = document.getElementById('corpo').value.trim();

            if (!validateInput(titulo, corpo)) return;

            const newPost = {
                userId: parseInt(userId),
                title: titulo,
                body: corpo
            };

            try {
                const response = await fetch(`${API_BASE_URL}/posts`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(newPost)
                });

                if (!response.ok) {
                    handleHttpError(response.status, 'Erro ao criar post');
                    return;
                }

                const data = await response.json();
                console.log('Post criado (simulado):', data);
                
                showAlert(`Post criado com sucesso! ID: ${data.id}`, 'success');
                formCriar.reset();

                allPosts.unshift(data);
                displayPosts();
                updateStats();

            } catch (error) {
                console.error('[Erro] Falha ao criar post:', error.message);
                showAlert('Erro ao criar post. Tente novamente.', 'error');
            }
        });

        formBuscar.addEventListener('submit', async (e) => {
            e.preventDefault();

            const postId = document.getElementById('buscar-id').value;

            if (!postId || postId < 1) {
                showAlert('ID inválido.', 'error');
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/posts/${postId}`);

                if (!response.ok) {
                    handleHttpError(response.status, `Erro ao buscar post #${postId}`);
                    return;
                }

                const post = await response.json();

                postsContainer.innerHTML = '';
                const postCard = document.createElement('div');
                postCard.className = 'post-card';
                postCard.innerHTML = `
                    <div class="post-header">
                        <span class="post-id">Post #${post.id}</span>
                        <span class="user-id">User #${post.userId}</span>
                    </div>
                    <h3 class="post-title">${sanitizeHTML(post.title)}</h3>
                    <p class="post-body">${sanitizeHTML(post.body)}</p>
                    <button class="btn-secondary" onclick="fetchPosts()">↩️ Voltar para todos os posts</button>
                `;
                postsContainer.appendChild(postCard);

                showAlert(`Post #${postId} encontrado!`, 'success');

            } catch (error) {
                console.error('[Erro] Falha ao buscar post:', error.message);
                showAlert('Erro ao buscar post.', 'error');
            }
        });

        formAtualizar.addEventListener('submit', async (e) => {
            e.preventDefault();

            const postId = document.getElementById('atualizar-id').value;
            const titulo = document.getElementById('atualizar-titulo').value.trim();
            const corpo = document.getElementById('atualizar-corpo').value.trim();

            if (!validateInput(titulo, corpo)) return;

            const updatedPost = {
                title: titulo,
                body: corpo
            };

            try {
                const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedPost)
                });

                if (!response.ok) {
                    handleHttpError(response.status, `Erro ao atualizar post #${postId}`);
                    return;
                }

                const data = await response.json();
                console.log('Post atualizado (simulado):', data);

                showAlert(`Post #${postId} atualizado com sucesso!`, 'success');
                formAtualizar.reset();

                const index = allPosts.findIndex(p => p.id == postId);
                if (index !== -1) {
                    allPosts[index] = { ...allPosts[index], ...data };
                    displayPosts();
                }

            } catch (error) {
                console.error('[Erro] Falha ao atualizar post:', error.message);
                showAlert('Erro ao atualizar post.', 'error');
            }
        });

        window.deletePost = async (postId) => {
            if (!confirm(`Tem certeza que deseja excluir o post #${postId}?`)) {
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    handleHttpError(response.status, `Erro ao excluir post #${postId}`);
                    return;
                }

                console.log(`Post #${postId} excluído (simulado)`);
                showAlert(`Post #${postId} excluído com sucesso!`, 'success');

                allPosts = allPosts.filter(p => p.id !== postId);
                displayPosts();
                updateStats();

            } catch (error) {
                console.error('[Erro] Falha ao excluir post:', error.message);
                showAlert('Erro ao excluir post.', 'error');
            }
        };

        window.editPost = (postId) => {
            const post = allPosts.find(p => p.id === postId);
            if (post) {
                document.getElementById('atualizar-id').value = postId;
                document.getElementById('atualizar-titulo').value = post.title;
                document.getElementById('atualizar-corpo').value = post.body;
                window.scrollTo({ top: 0, behavior: 'smooth' });
                showAlert('Dados carregados para edição!', 'info');
            }
        };

        btnAnterior.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                displayPosts();
                updateStats();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        btnProxima.addEventListener('click', () => {
            if ((currentPage * postsPerPage) < allPosts.length) {
                currentPage++;
                displayPosts();
                updateStats();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        fetchPosts();