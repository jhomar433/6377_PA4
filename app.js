//Base de datos de tickets de prueba iniciales
const initialTickets = [
    { id: "#128", asunto: "No puedo acceder a mi cuenta", cliente: "Juan Pérez", correo: "juan.perez@mail.com", categoria: "ACCESO", prioridad: "ALTA", estado: "Nuevo", asignado: "Por asignar", creado: "24/05/2024 10:30" },
    { id: "#127", asunto: "Error al generar reporte", cliente: "María López", correo: "maria.lopez@mail.com", categoria: "Reportes", prioridad: "MEDIA", estado: "En proceso", asignado: "Luis Hernández", creado: "24/05/2024 09:15" },
    { id: "#126", asunto: "Solicitud de nueva funcionalidad", cliente: "Carlos Ruiz", correo: "carlos.ruiz@mail.com", categoria: "Mejoras", prioridad: "BAJA", estado: "En proceso", asignado: "Ana García", creado: "23/05/2024 16:45" },
    { id: "#125", asunto: "La aplicación se cierra sola", cliente: "Laura Torres", correo: "laura.torres@mail.com", categoria: "ACCESO", prioridad: "ALTA", estado: "Resuelto", asignado: "Luis Hernández", creado: "23/05/2024 14:20" },
    { id: "#1000", asunto: "Ticket previo de Stefano", cliente: "STEFANO", correo: "stefano@mail.com", categoria: "ACCESO", prioridad: "ALTA", estado: "Nuevo", asignado: "Por asignar", creado: "22/05/2024 11:05" }
];

//Inicializar localStorage si está vacío
if (!localStorage.getItem("tickets")) {
    localStorage.setItem("tickets", JSON.stringify(initialTickets));
}

let currentRole = "";
let currentUserName = "";

//LOGIN SYSTEM
document.getElementById("login-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const roleSelect = document.getElementById("login-role");
    currentRole = roleSelect.value;
    currentUserName = roleSelect.options[roleSelect.selectedIndex].text;

    document.getElementById("login-section").classList.add("d-none");
    document.getElementById("dashboard-section").classList.remove("d-none");
    document.getElementById("user-display").innerText = currentUserName;

    configurarVistaPorRol();
    renderTickets();
});

function logout() {
    document.getElementById("login-section").classList.remove("d-none");
    document.getElementById("dashboard-section").classList.add("d-none");
    currentRole = "";
}

//Configurar vista
function configurarVistaPorRol() {
    const filtersContainer = document.getElementById("filters-container");
    const btnNuevoTicket = document.getElementById("btn-nuevo-ticket");

    if (currentRole === "usuario") {
        //"no mostrar ningún filtro" para el usuario
        filtersContainer.classList.remove("row");
        filtersContainer.style.display = "none"; //Se ocultan contenedores de filtros
        btnNuevoTicket.style.display = "block"; //Permite crear ticket
        //Adjuntamos el botón por fuera para que pueda usarlo
        document.getElementById("dashboard-section").insertBefore(btnNuevoTicket, document.querySelector(".card"));
    } else if (currentRole === "admin") {
        filtersContainer.style.display = "flex";
        filtersContainer.classList.add("row");
        btnNuevoTicket.style.display = "none"; //El admin gestiona, no crea.
    } else {
        //Técnicos
        filtersContainer.style.display = "flex";
        filtersContainer.classList.add("row");
        btnNuevoTicket.style.display = "none";
    }
}

//RENDERIZADO Y FILTRADO DE TICKETS
function renderTickets() {
    const tickets = JSON.parse(localStorage.getItem("tickets"));
    const tbody = document.getElementById("tickets-table-body");
    tbody.innerHTML = "";

    //Captura de filtros
    const fEstado = document.getElementById("filter-estado").value;
    const fPrioridad = document.getElementById("filter-prioridad").value;
    const fCategoria = document.getElementById("filter-categoria").value;
    const fSearch = document.getElementById("filter-search").value.toLowerCase();

    tickets.forEach((ticket, index) => {
        //FILTROS POR ACTOR
        //1. Usuario solo ve sus propios tickets
        if (currentRole === "usuario" && ticket.cliente !== "STEFANO") return;
        
        //2. Técnico solo ve los tickets asignados a su nombre
        if (currentRole === "tecnico_ana" && ticket.asignado !== "Ana García") return;
        if (currentRole === "tecnico_luis" && ticket.asignado !== "Luis Hernández") return;

        //FILTROS DE BARRA SUPERIOR
        if (currentRole !== "usuario") {
            if (fEstado !== "Todos" && ticket.estado !== fEstado) return;
            if (fPrioridad !== "Todos" && ticket.prioridad !== fPrioridad) return;
            if (fCategoria !== "Todos" && ticket.categoria !== fCategoria) return;
            if (fSearch && !ticket.asunto.toLowerCase().includes(fSearch) && !ticket.cliente.toLowerCase().includes(fSearch)) return;
        }

        //Estilos de Insignias
        const badgePrioridad = `badge-${ticket.prioridad.toLowerCase()}`;
        const badgeEstado = `estado-${ticket.estado.toLowerCase().replace(" ", "")}`;

        //Construcción de Fila Dinámica
        let fila = `<tr>
            <td><strong class="text-primary">${ticket.id}</strong></td>
            <td><strong>${ticket.asunto}</strong><br><span class="text-muted text-truncate d-inline-block" style="max-width: 250px;">Detalles del requerimiento...</span></td>
            <td>${ticket.cliente}<br><span class="text-muted text-xs">${ticket.correo || 'user@mail.com'}</span></td>
            <td>${ticket.categoria}</td>
            <td><span class="badge ${badgePrioridad}">${ticket.prioridad}</span></td>
            <td><span class="badge ${badgeEstado}">${ticket.estado}</span></td>`;

        //Columna Asignado A
        if (currentRole === "admin") {
            fila += `<td>
                <select class="form-select form-select-sm" onchange="asignarTecnico(${index}, this.value)">
                    <option value="Por asignar" ${ticket.asignado === 'Por asignar' ? 'selected' : ''}>Por asignar...</option>
                    <option value="Ana García" ${ticket.asignado === 'Ana García' ? 'selected' : ''}>Ana García</option>
                    <option value="Luis Hernández" ${ticket.asignado === 'Luis Hernández' ? 'selected' : ''}>Luis Hernández</option>
                </select>
            </td>`;
        } else {
            fila += `<td><i class="bi bi-person-circle"></i> ${ticket.asignado}</td>`;
        }

        fila += `<td>${ticket.creado}</td>`;

        //Botones de Acciones según el rol
        fila += `<td>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-light border" title="Ver"><i class="bi bi-eye"></i></button>`;
        
        if (currentRole.startsWith("tecnico")) {
            fila += `<button class="btn btn-light border text-warning" title="Cambiar Estado" onclick="abrirModalEstado('${ticket.id}')"><i class="bi bi-pencil-square"></i></button>`;
        } else {
            fila += `<button class="btn btn-light border" title="Editar" disabled><i class="bi bi-pencil"></i></button>`;
        }
        
        fila += `</div></td></tr>`;

        tbody.innerHTML += fila;
    });
}

//MODULO CREAR TICKET (USUARIO)
document.getElementById("form-nuevo-ticket").addEventListener("submit", function(e) {
    e.preventDefault();
    const tickets = JSON.parse(localStorage.getItem("tickets"));

    const nuevoTicket = {
        id: "#" + document.getElementById("form-codigo").value,
        asunto: document.getElementById("form-asunto").value,
        cliente: document.getElementById("form-usuario").value,
        correo: "stefano@techsolutions.com",
        categoria: document.getElementById("form-categoria").value,
        prioridad: document.getElementById("form-prioridad").value,
        estado: "Nuevo",
        asignado: "Por asignar", //Inicialmente por asignar al inicio
        creado: document.getElementById("form-fecha").value + " 12:00"
    };

    tickets.unshift(nuevoTicket); //Agregar al inicio de la lista
    localStorage.setItem("tickets", JSON.stringify(tickets));

    //Cerrar Modal de Bootstrap de forma segura
    const modalElement = document.getElementById('modalNuevoTicket');
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide();

    //Resetear el formulario e incrementar ID ficticio para una siguiente simulación
    document.getElementById("form-codigo").value = parseInt(document.getElementById("form-codigo").value) + 1;
    
    renderTickets();
});

//MODULO ASIGNACIÓN (ADMINISTRADOR)
function asignarTecnico(index, tecnicoNom) {
    const tickets = JSON.parse(localStorage.getItem("tickets"));
    tickets[index].asignado = tecnicoNom;
    tickets[index].estado = tecnicoNom !== "Por asignar" ? "Asignado" : "Nuevo"; //Flujo del sistema
    localStorage.setItem("tickets", JSON.stringify(tickets));
    renderTickets();
    alert(`Ticket actualizado. Asignado a: ${tecnicoNom}`);
}

//MODULO CAMBIAR ESTADO (TÉCNICO)
function abrirModalEstado(ticketId) {
    document.getElementById("edit-ticket-id").value = ticketId;
    const myModal = new bootstrap.Modal(document.getElementById('modalEditarEstado'));
    myModal.show();
}

function guardarEstadoTecnico() {
    const id = document.getElementById("edit-ticket-id").value;
    const nuevoEstado = document.getElementById("edit-ticket-estado").value;
    const tickets = JSON.parse(localStorage.getItem("tickets"));

    const index = tickets.findIndex(t => t.id === id);
    if (index !== -1) {
        tickets[index].estado = nuevoEstado;
        localStorage.setItem("tickets", JSON.stringify(tickets));
        
        const modalElement = document.getElementById('modalEditarEstado');
        const modal = bootstrap.Modal.getInstance(modalElement);
        modal.hide();
        
        renderTickets();
    }
}