// Datos de ejemplo para la tabla
const usersData = [
    { id: 1, nombre: "Aldair", rol: "Admin", estado: "Activo", email: "aldair@example.com", fechaRegistro: "2024-01-15" },
    { id: 2, nombre: "María", rol: "Docente", estado: "Inactivo", email: "maria@example.com", fechaRegistro: "2024-02-20" },
    { id: 3, nombre: "Carlos", rol: "Estudiante", estado: "Activo", email: "carlos@example.com", fechaRegistro: "2024-01-10" },
    { id: 4, nombre: "Ana", rol: "Docente", estado: "Activo", email: "ana@example.com", fechaRegistro: "2024-03-05" },
    { id: 5, nombre: "Luis", rol: "Estudiante", estado: "Inactivo", email: "luis@example.com", fechaRegistro: "2024-02-28" },
    { id: 6, nombre: "Sofía", rol: "Admin", estado: "Activo", email: "sofia@example.com", fechaRegistro: "2024-01-22" },
    { id: 7, nombre: "Pedro", rol: "Estudiante", estado: "Activo", email: "pedro@example.com", fechaRegistro: "2024-03-12" },
    { id: 8, nombre: "Laura", rol: "Docente", estado: "Inactivo", email: "laura@example.com", fechaRegistro: "2024-02-14" },
    { id: 9, nombre: "Miguel", rol: "Admin", estado: "Activo", email: "miguel@example.com", fechaRegistro: "2024-01-30" },
    { id: 10, nombre: "Elena", rol: "Estudiante", estado: "Inactivo", email: "elena@example.com", fechaRegistro: "2024-03-08" }
];

// Variables globales
let currentPage = 1;
const rowsPerPage = 5;
let filteredData = [...usersData];
let sortConfig = { key: null, direction: 'asc' };
let selectedUsers = new Set();
let chartInstances = {};

// Inicializar dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar gráficos
    initCharts();
    
    // Cargar datos en la tabla
    loadTableData();
    
    // Configurar eventos
    setupEventListeners();
    
    // Manejar redimensionamiento de ventana
    window.addEventListener('resize', handleResize);
    
    // Cargar preferencias
    loadPreferences();
    
    // Inicializar tooltips de Bootstrap
    initTooltips();
    
    // Simular carga inicial
    simulateInitialLoad();
});

// Simular carga inicial
function simulateInitialLoad() {
    const loadingElement = document.getElementById('initialLoading');
    if (loadingElement) {
        setTimeout(() => {
            loadingElement.style.opacity = '0';
            setTimeout(() => {
                loadingElement.remove();
                showNotification('Dashboard cargado exitosamente', 'success');
            }, 500);
        }, 1500);
    }
}

// Inicializar tooltips
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Inicializar gráficos
function initCharts() {
    // Gráfico de línea - Ventas por mes
    const lineCtx = document.getElementById('lineChart').getContext('2d');
    chartInstances.lineChart = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            datasets: [{
                label: 'Ventas',
                data: [12000, 19000, 15000, 25000, 22000, 30000, 28000, 32000, 35000, 30000, 28000, 40000],
                borderColor: '#ff6b00',
                backgroundColor: 'rgba(255, 107, 0, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    // Gráfico de dona - Porcentaje de tráfico
    const doughnutCtx = document.getElementById('doughnutChart').getContext('2d');
    chartInstances.doughnutChart = new Chart(doughnutCtx, {
        type: 'doughnut',
        data: {
            labels: ['Directo', 'Referidos', 'Social', 'Búsqueda'],
            datasets: [{
                data: [40, 25, 20, 15],
                backgroundColor: [
                    '#4e73df',
                    '#1cc88a',
                    '#36b9cc',
                    '#f6c23e'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            cutout: '70%'
        }
    });

    // Actualizar gráfico de barras
    updateBarChart();
}

// Cargar datos en la tabla
function loadTableData() {
    const tableBody = document.getElementById('tableBody');
    const loadingElement = document.getElementById('tableLoading');
    
    // Mostrar loading
    tableBody.innerHTML = '';
    if (loadingElement) loadingElement.style.display = 'block';
    
    setTimeout(() => {
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        const pageData = filteredData.slice(startIndex, endIndex);
        
        if (loadingElement) loadingElement.style.display = 'none';
        
        if (pageData.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-5">
                        <div class="empty-state">
                            <i class="bi bi-search display-4 text-muted mb-3"></i>
                            <h5 class="text-muted">No se encontraron resultados</h5>
                            <p class="text-muted mb-3">Intenta ajustar los filtros o agregar nuevos usuarios</p>
                            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addUserModal">
                                <i class="bi bi-plus-circle me-1"></i> Agregar Usuario
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            pageData.forEach(user => {
                const statusClass = user.estado === 'Activo' ? 'badge-success' : 'badge-warning';
                const isSelected = selectedUsers.has(user.id);
                
                const row = document.createElement('tr');
                row.className = isSelected ? 'table-selected' : '';
                row.innerHTML = `
                    <td>
                        <div class="form-check">
                            <input class="form-check-input user-checkbox" type="checkbox" 
                                   data-user-id="${user.id}" ${isSelected ? 'checked' : ''}>
                        </div>
                    </td>
                    <td>${user.id}</td>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="user-avatar me-2">
                                ${user.nombre.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div class="fw-semibold">${user.nombre}</div>
                                <small class="text-muted">${user.email}</small>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="role-badge role-${user.rol.toLowerCase()}">${user.rol}</span>
                    </td>
                    <td><span class="badge ${statusClass}">${user.estado}</span></td>
                    <td>${formatDate(user.fechaRegistro)}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-success action-btn edit-user" 
                                data-id="${user.id}" data-bs-toggle="tooltip" title="Editar usuario">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger action-btn delete-user" 
                                data-id="${user.id}" data-bs-toggle="tooltip" title="Eliminar usuario">
                            <i class="bi bi-trash"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-info action-btn view-user" 
                                data-id="${user.id}" data-bs-toggle="tooltip" title="Ver detalles">
                            <i class="bi bi-eye"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            
            // Re-inicializar tooltips para los nuevos elementos
            initTooltips();
        }
        
        updatePagination();
        updateSelectionCounter();
        updateBulkActions();
        
    }, 500); // Simular delay de carga
}

// Formatear fecha
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
}

// Actualizar paginación
function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    const pageInfo = document.getElementById('pageInfo');
    const rowsInfo = document.getElementById('rowsInfo');
    
    if (pageInfo) {
        pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    }
    
    if (rowsInfo) {
        const start = ((currentPage - 1) * rowsPerPage) + 1;
        const end = Math.min(currentPage * rowsPerPage, filteredData.length);
        rowsInfo.textContent = `Mostrando ${start}-${end} de ${filteredData.length} registros`;
    }
    
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages || totalPages === 0;
    
    // Actualizar botones de paginación rápida
    document.getElementById('firstPage').disabled = currentPage === 1;
    document.getElementById('lastPage').disabled = currentPage === totalPages || totalPages === 0;
}

// Configurar eventos
function setupEventListeners() {
    // Toggle sidebar
    document.querySelectorAll('.toggle-sidebar').forEach(button => {
        button.addEventListener('click', function() {
            if (window.innerWidth >= 993) {
                toggleSidebar();
            } else {
                showMobileSidebar();
            }
        });
    });
    
    // Sidebar móvil
    document.getElementById('mobileSidebarToggle').addEventListener('click', showMobileSidebar);
    document.querySelector('.sidebar-close').addEventListener('click', hideMobileSidebar);
    document.querySelector('.sidebar-overlay').addEventListener('click', hideMobileSidebar);
    
    // Modo oscuro
    document.querySelector('.toggle-dark-mode').addEventListener('click', toggleDarkMode);
    
    // Búsqueda y filtros
    document.getElementById('tableSearch').addEventListener('input', debounce(filterTable, 300));
    document.getElementById('roleFilter').addEventListener('change', filterTable);
    document.getElementById('statusFilter').addEventListener('change', filterTable);
    document.getElementById('dateFilter').addEventListener('change', filterTable);
    
    // Paginación
    document.getElementById('prevPage').addEventListener('click', goToPrevPage);
    document.getElementById('nextPage').addEventListener('click', goToNextPage);
    document.getElementById('firstPage').addEventListener('click', goToFirstPage);
    document.getElementById('lastPage').addEventListener('click', goToLastPage);
    
    // Usuarios
    document.getElementById('saveUser').addEventListener('click', saveUser);
    
    // Delegación de eventos
    document.getElementById('tableBody').addEventListener('click', handleTableActions);
    document.getElementById('tableBody').addEventListener('change', handleCheckboxChange);
    
    // Acciones masivas
    document.getElementById('selectAll').addEventListener('change', toggleSelectAll);
    document.getElementById('bulkDelete').addEventListener('click', bulkDeleteUsers);
    document.getElementById('bulkActivate').addEventListener('click', bulkUpdateStatus);
    document.getElementById('bulkDeactivate').addEventListener('click', bulkUpdateStatus);
    
    // Exportar datos
    document.getElementById('exportExcel').addEventListener('click', exportToExcel);
    document.getElementById('exportPDF').addEventListener('click', exportToPDF);
    
    // Búsqueda global
    document.getElementById('globalSearch').addEventListener('input', debounce(globalSearch, 500));
    
    // Cerrar sidebar en móviles al hacer clic en enlaces
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth < 993) {
                hideMobileSidebar();
            }
        });
    });
    
    // Resetear formulario al cerrar modal
    document.getElementById('addUserModal').addEventListener('hidden.bs.modal', resetUserForm);
}

// Debounce para búsqueda
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Manejar acciones de la tabla
function handleTableActions(e) {
    if (e.target.closest('.edit-user')) {
        const userId = parseInt(e.target.closest('.edit-user').getAttribute('data-id'));
        editUser(userId);
    }
    
    if (e.target.closest('.delete-user')) {
        const userId = parseInt(e.target.closest('.delete-user').getAttribute('data-id'));
        deleteUser(userId);
    }
    
    if (e.target.closest('.view-user')) {
        const userId = parseInt(e.target.closest('.view-user').getAttribute('data-id'));
        viewUser(userId);
    }
}

// Manejar checkboxes
function handleCheckboxChange(e) {
    if (e.target.classList.contains('user-checkbox')) {
        const userId = parseInt(e.target.getAttribute('data-user-id'));
        if (e.target.checked) {
            selectedUsers.add(userId);
        } else {
            selectedUsers.delete(userId);
        }
        
        // Actualizar UI
        const row = e.target.closest('tr');
        if (row) {
            row.classList.toggle('table-selected', e.target.checked);
        }
        
        updateSelectionCounter();
        updateBulkActions();
        updateSelectAllCheckbox();
    }
}

// Seleccionar/deseleccionar todos
function toggleSelectAll(e) {
    const isChecked = e.target.checked;
    const checkboxes = document.querySelectorAll('.user-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = isChecked;
        const userId = parseInt(checkbox.getAttribute('data-user-id'));
        
        if (isChecked) {
            selectedUsers.add(userId);
        } else {
            selectedUsers.delete(userId);
        }
    });
    
    // Actualizar filas
    document.querySelectorAll('#tableBody tr').forEach(row => {
        row.classList.toggle('table-selected', isChecked);
    });
    
    updateSelectionCounter();
    updateBulkActions();
}

// Actualizar contador de selección
function updateSelectionCounter() {
    const counter = document.getElementById('selectedCount');
    if (counter) {
        counter.textContent = selectedUsers.size;
        counter.style.display = selectedUsers.size > 0 ? 'inline' : 'none';
    }
}

// Actualizar acciones masivas
function updateBulkActions() {
    const bulkActions = document.getElementById('bulkActions');
    const hasSelection = selectedUsers.size > 0;
    
    if (bulkActions) {
        bulkActions.style.display = hasSelection ? 'flex' : 'none';
    }
}

// Actualizar checkbox "Seleccionar todos"
function updateSelectAllCheckbox() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.user-checkbox');
    const checkedCount = document.querySelectorAll('.user-checkbox:checked').length;
    
    if (selectAll && checkboxes.length > 0) {
        selectAll.checked = checkedCount === checkboxes.length;
        selectAll.indeterminate = checkedCount > 0 && checkedCount < checkboxes.length;
    }
}

// Navegación de páginas
function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        loadTableData();
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadTableData();
    }
}

function goToFirstPage() {
    currentPage = 1;
    loadTableData();
}

function goToLastPage() {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    currentPage = totalPages;
    loadTableData();
}

// Filtrar tabla
function filterTable() {
    const searchTerm = document.getElementById('tableSearch').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    filteredData = usersData.filter(user => {
        const matchesSearch = user.nombre.toLowerCase().includes(searchTerm) || 
                             user.email.toLowerCase().includes(searchTerm);
        const matchesRole = roleFilter === '' || user.rol === roleFilter;
        const matchesStatus = statusFilter === '' || user.estado === statusFilter;
        const matchesDate = dateFilter === '' || user.fechaRegistro.includes(dateFilter);
        
        return matchesSearch && matchesRole && matchesStatus && matchesDate;
    });
    
    currentPage = 1;
    selectedUsers.clear();
    loadTableData();
}

// Búsqueda global
function globalSearch() {
    const searchTerm = document.getElementById('globalSearch').value.toLowerCase();
    
    if (searchTerm.length === 0) {
        // Restaurar estado original
        filteredData = [...usersData];
        loadTableData();
        return;
    }
    
    // Buscar en todos los campos relevantes
    filteredData = usersData.filter(user => 
        user.nombre.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.rol.toLowerCase().includes(searchTerm) ||
        user.estado.toLowerCase().includes(searchTerm)
    );
    
    currentPage = 1;
    loadTableData();
    
    // Mostrar resultados de búsqueda global
    showNotification(`Se encontraron ${filteredData.length} resultados para "${searchTerm}"`, 'info');
}

// Guardar usuario
function saveUser() {
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role = document.getElementById('userRole').value;
    const status = document.getElementById('userStatus').value;
    const editId = document.getElementById('saveUser').getAttribute('data-edit-id');
    
    // Validación
    const errors = validateUserForm({ name, email, role, status });
    if (errors.length > 0) {
        showNotification(errors.join(', '), 'warning');
        return;
    }
    
    let userAction = '';
    
    if (editId) {
        // Modo edición
        const userId = parseInt(editId);
        const userIndex = usersData.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            usersData[userIndex].nombre = name;
            usersData[userIndex].email = email;
            usersData[userIndex].rol = role;
            usersData[userIndex].estado = status;
            userAction = 'editado';
        }
    } else {
        // Modo creación
        const newId = usersData.length > 0 ? Math.max(...usersData.map(u => u.id)) + 1 : 1;
        const newUser = {
            id: newId,
            nombre: name,
            email: email,
            rol: role,
            estado: status,
            fechaRegistro: new Date().toISOString().split('T')[0]
        };
        
        usersData.push(newUser);
        userAction = 'creado';
    }
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
    modal.hide();
    
    // Mostrar notificación
    showSuccessNotification(`Usuario ${userAction} exitosamente`, name, userAction);
    
    // Actualizar UI
    filterTable();
    updateBarChart();
}

// Validar formulario de usuario
function validateUserForm(userData) {
    const errors = [];
    
    if (!userData.name || userData.name.length < 2) {
        errors.push('El nombre debe tener al menos 2 caracteres');
    }
    
    if (!userData.email || !isValidEmail(userData.email)) {
        errors.push('El email no es válido');
    }
    
    if (!userData.role) {
        errors.push('Debe seleccionar un rol');
    }
    
    if (!userData.status) {
        errors.push('Debe seleccionar un estado');
    }
    
    return errors;
}

// Validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Resetear formulario
function resetUserForm() {
    document.getElementById('userForm').reset();
    document.getElementById('addUserModalLabel').textContent = 'Agregar Usuario';
    document.getElementById('saveUser').textContent = 'Guardar';
    document.getElementById('saveUser').removeAttribute('data-edit-id');
    document.getElementById('userEmail').style.display = 'block';
    
    // Limpiar errores de validación
    clearValidationErrors();
}

// Limpiar errores de validación
function clearValidationErrors() {
    document.querySelectorAll('.is-invalid').forEach(element => {
        element.classList.remove('is-invalid');
    });
    document.querySelectorAll('.invalid-feedback').forEach(element => {
        element.remove();
    });
}

// Editar usuario
function editUser(userId) {
    const user = usersData.find(u => u.id === userId);
    if (user) {
        document.getElementById('userName').value = user.nombre;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.rol;
        document.getElementById('userStatus').value = user.estado;
        
        document.getElementById('addUserModalLabel').textContent = 'Editar Usuario';
        document.getElementById('saveUser').textContent = 'Actualizar';
        document.getElementById('saveUser').setAttribute('data-edit-id', userId);
        document.getElementById('userEmail').style.display = 'none';
        
        const modal = new bootstrap.Modal(document.getElementById('addUserModal'));
        modal.show();
    }
}

// Ver usuario
function viewUser(userId) {
    const user = usersData.find(u => u.id === userId);
    if (user) {
        // Crear modal de vista
        const viewModal = document.createElement('div');
        viewModal.className = 'modal fade user-details-modal';
        viewModal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-circle me-2"></i>
                            Detalles del Usuario
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="user-profile text-center mb-4">
                            <div class="user-avatar-large mb-3">
                                ${user.nombre.charAt(0).toUpperCase()}
                            </div>
                            <h4>${user.nombre}</h4>
                            <small class="text-muted">${user.email}</small>
                        </div>
                        <div class="user-details">
                            <div class="detail-item">
                                <strong>Rol:</strong>
                                <span class="role-badge role-${user.rol.toLowerCase()}">${user.rol}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Estado:</strong>
                                <span class="badge ${user.estado === 'Activo' ? 'badge-success' : 'badge-warning'}">${user.estado}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Fecha de Registro:</strong>
                                <span>${formatDate(user.fechaRegistro)}</span>
                            </div>
                            <div class="detail-item">
                                <strong>ID:</strong>
                                <span>${user.id}</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="button" class="btn btn-primary edit-from-view" data-user-id="${user.id}">
                            <i class="bi bi-pencil me-1"></i>Editar
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(viewModal);
        const modal = new bootstrap.Modal(viewModal);
        modal.show();

        // Configurar evento para editar desde la vista
        viewModal.querySelector('.edit-from-view').addEventListener('click', function() {
            modal.hide();
            setTimeout(() => editUser(userId), 300);
        });

        // Limpiar modal cuando se cierre
        viewModal.addEventListener('hidden.bs.modal', function() {
            document.body.removeChild(viewModal);
        });
    }
}

// Eliminar usuario
function deleteUser(userId) {
    const user = usersData.find(u => u.id === userId);
    if (!user) return;

    const deleteModal = document.createElement('div');
    deleteModal.className = 'modal fade custom-delete-modal';
    deleteModal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="bi bi-exclamation-triangle text-warning me-2"></i>
                        Eliminar usuario
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body text-center">
                    <div class="delete-icon mb-3">
                        <i class="bi bi-trash text-danger" style="font-size: 3rem;"></i>
                    </div>
                    <h6 class="mb-3">¿Estás seguro de eliminar al usuario <strong>"${user.nombre}"</strong>?</h6>
                    <p class="text-muted small">Esta acción no se puede deshacer y se perderán todos los datos asociados.</p>
                </div>
                <div class="modal-footer justify-content-center">
                    <button type="button" class="btn btn-outline-secondary cancel-btn" data-bs-dismiss="modal">
                        Cancelar
                    </button>
                    <button type="button" class="btn btn-danger confirm-delete-btn">
                        <i class="bi bi-trash me-1"></i>Sí, eliminar
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(deleteModal);
    const modal = new bootstrap.Modal(deleteModal);
    modal.show();

    const confirmBtn = deleteModal.querySelector('.confirm-delete-btn');
    confirmBtn.addEventListener('click', function() {
        const index = usersData.findIndex(u => u.id === userId);
        if (index !== -1) {
            const deletedUserName = usersData[index].nombre;
            usersData.splice(index, 1);
            selectedUsers.delete(userId);
            filterTable();
            updateBarChart();
            
            showSuccessNotification('Usuario eliminado exitosamente', deletedUserName, 'eliminado');
        }
        modal.hide();
    });

    deleteModal.addEventListener('hidden.bs.modal', function() {
        document.body.removeChild(deleteModal);
    });
}

// Eliminación masiva
function bulkDeleteUsers() {
    if (selectedUsers.size === 0) return;

    const deleteModal = document.createElement('div');
    deleteModal.className = 'modal fade custom-delete-modal';
    deleteModal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="bi bi-exclamation-triangle text-warning me-2"></i>
                        Eliminar usuarios seleccionados
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body text-center">
                    <div class="delete-icon mb-3">
                        <i class="bi bi-people text-danger" style="font-size: 3rem;"></i>
                    </div>
                    <h6 class="mb-3">¿Estás seguro de eliminar <strong>${selectedUsers.size} usuarios</strong>?</h6>
                    <p class="text-muted small">Esta acción no se puede deshacer y se perderán todos los datos asociados.</p>
                </div>
                <div class="modal-footer justify-content-center">
                    <button type="button" class="btn btn-outline-secondary cancel-btn" data-bs-dismiss="modal">
                        Cancelar
                    </button>
                    <button type="button" class="btn btn-danger confirm-delete-btn">
                        <i class="bi bi-trash me-1"></i>Sí, eliminar todos
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(deleteModal);
    const modal = new bootstrap.Modal(deleteModal);
    modal.show();

    const confirmBtn = deleteModal.querySelector('.confirm-delete-btn');
    confirmBtn.addEventListener('click', function() {
        // Eliminar usuarios seleccionados
        usersData = usersData.filter(user => !selectedUsers.has(user.id));
        selectedUsers.clear();
        filterTable();
        updateBarChart();
        
        showSuccessNotification(`${selectedUsers.size} usuarios eliminados exitosamente`, '', 'eliminados');
        modal.hide();
    });

    deleteModal.addEventListener('hidden.bs.modal', function() {
        document.body.removeChild(deleteModal);
    });
}

// Actualización masiva de estado
function bulkUpdateStatus(e) {
    if (selectedUsers.size === 0) return;
    
    const action = e.target.id === 'bulkActivate' ? 'Activo' : 'Inactivo';
    
    // Actualizar estado de usuarios seleccionados
    usersData.forEach(user => {
        if (selectedUsers.has(user.id)) {
            user.estado = action;
        }
    });
    
    filterTable();
    updateBarChart();
    
    showSuccessNotification(`${selectedUsers.size} usuarios ${action === 'Activo' ? 'activados' : 'desactivados'} exitosamente`, '', 'actualizados');
}

// Función para mostrar notificaciones de éxito
function showSuccessNotification(message, userName, action) {
    const notification = document.createElement('div');
    notification.className = 'modal fade success-notification-modal';
    notification.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content success-notification">
                <div class="modal-body text-center p-4">
                    <div class="success-icon mb-3">
                        <i class="bi bi-check-circle-fill text-success" style="font-size: 3rem;"></i>
                    </div>
                    <h4 class="mb-2">${message}</h4>
                    <p class="text-muted small">${userName ? `El usuario <strong>"${userName}"</strong> ha sido ${action} correctamente.` : `Los usuarios han sido ${action} correctamente.`}</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(notification);
    const modal = new bootstrap.Modal(notification);
    modal.show();

    setTimeout(() => {
        modal.hide();
        notification.addEventListener('hidden.bs.modal', function() {
            if (notification.parentNode) {
                notification.remove();
            }
        });
    }, 3000);
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show notification-toast`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    const icons = {
        success: 'bi-check-circle-fill',
        warning: 'bi-exclamation-triangle-fill',
        danger: 'bi-x-circle-fill',
        info: 'bi-info-circle-fill'
    };
    
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="bi ${icons[type] || 'bi-info-circle-fill'} me-2"></i>
            <span>${message}</span>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Actualizar gráfico de barras
function updateBarChart() {
    const adminCount = usersData.filter(u => u.rol === 'Admin').length;
    const docenteCount = usersData.filter(u => u.rol === 'Docente').length;
    const estudianteCount = usersData.filter(u => u.rol === 'Estudiante').length;
    
    if (chartInstances.barChart) {
        chartInstances.barChart.data.datasets[0].data = [adminCount, docenteCount, estudianteCount];
        chartInstances.barChart.update();
    } else {
        // Crear gráfico si no existe
        const barCtx = document.getElementById('barChart').getContext('2d');
        chartInstances.barChart = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['Admin', 'Docente', 'Estudiante'],
                datasets: [{
                    label: 'Usuarios',
                    data: [adminCount, docenteCount, estudianteCount],
                    backgroundColor: '#ff6b00',
                    borderWidth: 0,
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }
}

// Exportar a Excel
function exportToExcel() {
    const dataToExport = filteredData.length > 0 ? filteredData : usersData;
    
    // Simular exportación
    showNotification(`Preparando exportación de ${dataToExport.length} registros a Excel...`, 'info');
    
    setTimeout(() => {
        showSuccessNotification('Datos exportados exitosamente', '', 'exportados');
    }, 2000);
}

// Exportar a PDF
function exportToPDF() {
    const dataToExport = filteredData.length > 0 ? filteredData : usersData;
    
    // Simular exportación
    showNotification(`Generando PDF con ${dataToExport.length} registros...`, 'info');
    
    setTimeout(() => {
        showSuccessNotification('PDF generado exitosamente', '', 'generado');
    }, 2000);
}

// Funciones de sidebar (mantener las existentes)
function toggleSidebar() {
    if (window.innerWidth >= 993) {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('collapsed');
        
        const toggleButtons = document.querySelectorAll('.toggle-sidebar');
        toggleButtons.forEach(button => {
            const icon = button.querySelector('i');
            if (sidebar.classList.contains('collapsed')) {
                icon.classList.remove('bi-chevron-left');
                icon.classList.add('bi-chevron-right');
            } else {
                icon.classList.remove('bi-chevron-right');
                icon.classList.add('bi-chevron-left');
            }
        });
    }
}

function showMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    sidebar.classList.remove('collapsed');
    sidebar.classList.add('show');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function hideMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    sidebar.classList.remove('show');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    
    const icon = document.querySelector('.toggle-dark-mode i');
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.remove('bi-moon');
        icon.classList.add('bi-sun');
        localStorage.setItem('darkMode', 'enabled');
    } else {
        icon.classList.remove('bi-sun');
        icon.classList.add('bi-moon');
        localStorage.setItem('darkMode', 'disabled');
    }
    
    // Actualizar gráficos para modo oscuro
    updateChartsForDarkMode();
}

function updateChartsForDarkMode() {
    // Esta función podría actualizar los colores de los gráficos según el modo
    Object.values(chartInstances).forEach(chart => {
        chart.update();
    });
}

function handleResize() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    if (window.innerWidth >= 993) {
        sidebar.classList.remove('show');
        overlay.classList.remove('show');
        document.body.style.overflow = '';
    }
}

function loadPreferences() {
    const darkMode = localStorage.getItem('darkMode');
    if (darkMode === 'enabled') {
        document.body.classList.add('dark-mode');
        const icon = document.querySelector('.toggle-dark-mode i');
        icon.classList.remove('bi-moon');
        icon.classList.add('bi-sun');
    }
    
    // Cargar otras preferencias...
    // [CONTINUACIÓN DEL ARCHIVO main.js - Agregar después de la función loadPreferences]

// Limpiar filtros
document.getElementById('clearFilters').addEventListener('click', clearFilters);

function clearFilters() {
    document.getElementById('tableSearch').value = '';
    document.getElementById('roleFilter').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('dateFilter').value = '';
    
    filterTable();
    showNotification('Filtros limpiados correctamente', 'info');
}

// Gestión de temas avanzada
function initThemeSystem() {
    // Detectar preferencia del sistema
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('darkMode');
    
    // Aplicar tema basado en preferencias guardadas o del sistema
    if (savedTheme === 'enabled' || (!savedTheme && systemPrefersDark)) {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
    
    // Escuchar cambios en la preferencia del sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('darkMode')) {
            if (e.matches) {
                enableDarkMode();
            } else {
                disableDarkMode();
            }
        }
    });
}

function enableDarkMode() {
    document.body.classList.add('dark-mode');
    const icon = document.querySelector('.toggle-dark-mode i');
    if (icon) {
        icon.classList.remove('bi-moon');
        icon.classList.add('bi-sun');
    }
    localStorage.setItem('darkMode', 'enabled');
    updateChartsTheme('dark');
}

function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    const icon = document.querySelector('.toggle-dark-mode i');
    if (icon) {
        icon.classList.remove('bi-sun');
        icon.classList.add('bi-moon');
    }
    localStorage.setItem('darkMode', 'disabled');
    updateChartsTheme('light');
}

// Actualizar temas de gráficos
function updateChartsTheme(theme) {
    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
    const textColor = isDark ? 'rgba(255, 255, 255, 0.8)' : '#666';
    
    Object.values(chartInstances).forEach(chart => {
        if (chart.options.scales) {
            // Actualizar escalas
            Object.keys(chart.options.scales).forEach(scaleKey => {
                const scale = chart.options.scales[scaleKey];
                if (scale.grid) {
                    scale.grid.color = gridColor;
                }
                if (scale.ticks) {
                    scale.ticks.color = textColor;
                }
            });
            
            // Actualizar leyendas
            if (chart.options.plugins.legend && chart.options.plugins.legend.labels) {
                chart.options.plugins.legend.labels.color = textColor;
            }
        }
        chart.update();
    });
}

// Gestión de notificaciones avanzada
function initNotificationSystem() {
    // Verificar si hay notificaciones pendientes
    const pendingNotifications = JSON.parse(localStorage.getItem('pendingNotifications') || '[]');
    
    if (pendingNotifications.length > 0) {
        pendingNotifications.forEach(notification => {
            showPersistentNotification(notification.message, notification.type);
        });
        localStorage.removeItem('pendingNotifications');
    }
}

function showPersistentNotification(message, type = 'info') {
    // Guardar notificación para mostrarla incluso después de recargar
    const pendingNotifications = JSON.parse(localStorage.getItem('pendingNotifications') || '[]');
    pendingNotifications.push({ message, type, timestamp: Date.now() });
    localStorage.setItem('pendingNotifications', JSON.stringify(pendingNotifications));
    
    showNotification(message, type);
}

// Gestión de datos offline
function initOfflineSupport() {
    // Guardar datos localmente para soporte offline
    localStorage.setItem('usersData', JSON.stringify(usersData));
    
    // Escuchar eventos de conexión
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOfflineStatus);
}

function handleOnlineStatus() {
    showNotification('Conexión restaurada - Sincronizando datos...', 'success');
    // Aquí podrías agregar lógica para sincronizar con el servidor
}

function handleOfflineStatus() {
    showNotification('Estás trabajando sin conexión - Modo offline activado', 'warning');
    
    // Cargar datos desde localStorage
    const savedData = localStorage.getItem('usersData');
    if (savedData) {
        usersData = JSON.parse(savedData);
        loadTableData();
    }
}

// Búsqueda avanzada con más opciones
function initAdvancedSearch() {
    const searchInput = document.getElementById('globalSearch');
    
    // Sugerencias de búsqueda
    searchInput.addEventListener('focus', showSearchSuggestions);
    searchInput.addEventListener('input', handleSearchInput);
}

function showSearchSuggestions() {
    // Implementar lógica para mostrar sugerencias de búsqueda
    const popularSearches = ['Admin', 'Activo', 'Docente', '2024'];
    // Podrías mostrar un dropdown con estas sugerencias
}

function handleSearchInput(e) {
    // Búsqueda en tiempo real con más criterios
    const term = e.target.value.toLowerCase();
    
    if (term.length >= 2) {
        filteredData = usersData.filter(user => 
            Object.values(user).some(value => 
                String(value).toLowerCase().includes(term)
            )
        );
        currentPage = 1;
        loadTableData();
    } else if (term.length === 0) {
        filteredData = [...usersData];
        loadTableData();
    }
}

// Exportación de datos mejorada
function initExportSystem() {
    // Configurar eventos de exportación
    document.getElementById('exportExcel').addEventListener('click', exportToExcel);
    document.getElementById('exportPDF').addEventListener('click', exportToPDF);
}

// Mejorar exportación a Excel
function exportToExcel() {
    const dataToExport = filteredData.length > 0 ? filteredData : usersData;
    
    // Crear contenido CSV
    const headers = ['ID', 'Nombre', 'Email', 'Rol', 'Estado', 'Fecha Registro'];
    const csvContent = [
        headers.join(','),
        ...dataToExport.map(user => [
            user.id,
            `"${user.nombre}"`,
            `"${user.email}"`,
            `"${user.rol}"`,
            `"${user.estado}"`,
            `"${user.fechaRegistro}"`
        ].join(','))
    ].join('\n');
    
    // Crear y descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `usuarios_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessNotification('Datos exportados a Excel exitosamente', '', 'exportados');
}

// Mejorar exportación a PDF
function exportToPDF() {
    const dataToExport = filteredData.length > 0 ? filteredData : usersData;
    
    // Crear contenido HTML para el PDF
    const printWindow = window.open('', '_blank');
    const tableHtml = generatePrintableTable(dataToExport);
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Reporte de Usuarios</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                th { background-color: #f8f9fa; font-weight: bold; }
                .header { text-align: center; margin-bottom: 30px; }
                .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
                .badge-success { background: #28a745; color: white; }
                .badge-warning { background: #ffc107; color: black; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Reporte de Usuarios</h1>
                <p>Generado el ${new Date().toLocaleDateString('es-ES')}</p>
                <p>Total de registros: ${dataToExport.length}</p>
            </div>
            ${tableHtml}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
    
    showSuccessNotification('PDF generado exitosamente', '', 'generado');
}

function generatePrintableTable(data) {
    return `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Fecha Registro</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.nombre}</td>
                        <td>${user.email}</td>
                        <td>${user.rol}</td>
                        <td>
                            <span class="badge ${user.estado === 'Activo' ? 'badge-success' : 'badge-warning'}">
                                ${user.estado}
                            </span>
                        </td>
                        <td>${formatDate(user.fechaRegistro)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Gestión de errores
function initErrorHandling() {
    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handlePromiseRejection);
}

function handleGlobalError(event) {
    console.error('Error global:', event.error);
    showNotification('Ha ocurrido un error inesperado', 'danger');
}

function handlePromiseRejection(event) {
    console.error('Promise rechazada:', event.reason);
    showNotification('Error en una operación asíncrona', 'danger');
    event.preventDefault();
}

// Optimización de rendimiento
function initPerformanceOptimizations() {
    // Lazy loading para imágenes futuras
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
    
    // Debounce para eventos de redimensionamiento
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            handleResize();
        }, 250);
    });
}

// Estadísticas y analytics
function initAnalytics() {
    // Track de interacciones del usuario
    trackUserInteractions();
    trackPageView();
}

function trackUserInteractions() {
    const trackableElements = document.querySelectorAll('[data-track]');
    trackableElements.forEach(element => {
        element.addEventListener('click', () => {
            const action = element.getAttribute('data-track');
            logUserAction(action);
        });
    });
}

function trackPageView() {
    const pageView = {
        page: 'dashboard',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };
    
    // Guardar en localStorage para analytics
    const analytics = JSON.parse(localStorage.getItem('analytics') || '[]');
    analytics.push(pageView);
    localStorage.setItem('analytics', JSON.stringify(analytics));
}

function logUserAction(action) {
    const userAction = {
        action,
        timestamp: new Date().toISOString(),
        userId: 'current-user' // En una app real, usarías el ID del usuario autenticado
    };
    
    const userActions = JSON.parse(localStorage.getItem('userActions') || '[]');
    userActions.push(userAction);
    localStorage.setItem('userActions', JSON.stringify(userActions));
}

// Actualizar la función loadPreferences existente
function loadPreferences() {
    // Tema
    const darkMode = localStorage.getItem('darkMode');
    if (darkMode === 'enabled') {
        enableDarkMode();
    } else if (darkMode === 'disabled') {
        disableDarkMode();
    } else {
        // Usar preferencia del sistema si no hay configuración guardada
        initThemeSystem();
    }
    
    // Cargar otras preferencias
    const savedFilters = localStorage.getItem('tableFilters');
    if (savedFilters) {
        applySavedFilters(JSON.parse(savedFilters));
    }
    
    // Cargar configuración de paginación
    const savedRowsPerPage = localStorage.getItem('rowsPerPage');
    if (savedRowsPerPage) {
        rowsPerPage = parseInt(savedRowsPerPage);
    }
}

function applySavedFilters(filters) {
    if (filters.search) document.getElementById('tableSearch').value = filters.search;
    if (filters.role) document.getElementById('roleFilter').value = filters.role;
    if (filters.status) document.getElementById('statusFilter').value = filters.status;
    if (filters.date) document.getElementById('dateFilter').value = filters.date;
    
    filterTable();
}

// Guardar filtros automáticamente
function saveFilters() {
    const filters = {
        search: document.getElementById('tableSearch').value,
        role: document.getElementById('roleFilter').value,
        status: document.getElementById('statusFilter').value,
        date: document.getElementById('dateFilter').value
    };
    
    localStorage.setItem('tableFilters', JSON.stringify(filters));
}

// Modificar la función filterTable para guardar filtros
function filterTable() {
    const searchTerm = document.getElementById('tableSearch').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    filteredData = usersData.filter(user => {
        const matchesSearch = user.nombre.toLowerCase().includes(searchTerm) || 
                             user.email.toLowerCase().includes(searchTerm);
        const matchesRole = roleFilter === '' || user.rol === roleFilter;
        const matchesStatus = statusFilter === '' || user.estado === statusFilter;
        const matchesDate = dateFilter === '' || user.fechaRegistro.includes(dateFilter);
        
        return matchesSearch && matchesRole && matchesStatus && matchesDate;
    });
    
    currentPage = 1;
    selectedUsers.clear();
    loadTableData();
    
    // Guardar filtros
    saveFilters();
}

// Inicialización completa
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sistemas en orden
    initThemeSystem();
    initCharts();
    loadTableData();
    setupEventListeners();
    initNotificationSystem();
    initOfflineSupport();
    initAdvancedSearch();
    initExportSystem();
    initErrorHandling();
    initPerformanceOptimizations();
    initAnalytics();
    loadPreferences();
    initTooltips();
    simulateInitialLoad();
    
    // Manejar redimensionamiento de ventana
    window.addEventListener('resize', handleResize);
});

// Función para recargar datos (útil para debugging)
function reloadData() {
    usersData = [
        { id: 1, nombre: "Aldair", rol: "Admin", estado: "Activo", email: "aldair@example.com", fechaRegistro: "2024-01-15" },
        { id: 2, nombre: "María", rol: "Docente", estado: "Inactivo", email: "maria@example.com", fechaRegistro: "2024-02-20" },
        { id: 3, nombre: "Carlos", rol: "Estudiante", estado: "Activo", email: "carlos@example.com", fechaRegistro: "2024-01-10" },
        { id: 4, nombre: "Ana", rol: "Docente", estado: "Activo", email: "ana@example.com", fechaRegistro: "2024-03-05" },
        { id: 5, nombre: "Luis", rol: "Estudiante", estado: "Inactivo", email: "luis@example.com", fechaRegistro: "2024-02-28" },
        { id: 6, nombre: "Sofía", rol: "Admin", estado: "Activo", email: "sofia@example.com", fechaRegistro: "2024-01-22" },
        { id: 7, nombre: "Pedro", rol: "Estudiante", estado: "Activo", email: "pedro@example.com", fechaRegistro: "2024-03-12" },
        { id: 8, nombre: "Laura", rol: "Docente", estado: "Inactivo", email: "laura@example.com", fechaRegistro: "2024-02-14" },
        { id: 9, nombre: "Miguel", rol: "Admin", estado: "Activo", email: "miguel@example.com", fechaRegistro: "2024-01-30" },
        { id: 10, nombre: "Elena", rol: "Estudiante", estado: "Inactivo", email: "elena@example.com", fechaRegistro: "2024-03-08" }
    ];
    
    filteredData = [...usersData];
    currentPage = 1;
    selectedUsers.clear();
    loadTableData();
    updateBarChart();
    
    showNotification('Datos recargados correctamente', 'success');
}

// Hacer la función global para debugging (opcional)
window.reloadData = reloadData;
}
