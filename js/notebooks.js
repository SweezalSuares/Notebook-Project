let notebooks = JSON.parse(localStorage.getItem("notebooks")) || [];
let selectedCover="";
function render() {
    const grid = document.getElementById("notebookGrid");
    grid.innerHTML = '<div class="add" onclick="addNotebook()">＋<br>Add Notebook</div>';

    notebooks.forEach(nb => {

        // WRAPPER (card + title)
        let wrapper = document.createElement("div");
        wrapper.className = "notebook-wrapper";

        // COVER CARD
        let card = document.createElement("div");
        card.className = "card";

        if (nb.cover) {
            card.style.backgroundImage = `url(${nb.cover})`;
        } else {
            card.style.background = "#a56a43";
        }

        // DELETE BUTTON
        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "✕";
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deleteNotebook(nb.id);
        };

        card.appendChild(deleteBtn);

        // OPEN NOTEBOOK
        card.onclick = () => openNotebook(nb.id);

        // TITLE BELOW COVER
        let title = document.createElement("div");
        title.className = "nb-title";
        title.textContent = nb.name;

        // BUILD
        wrapper.appendChild(card);
        wrapper.appendChild(title);
        grid.appendChild(wrapper);
    });
}



function addNotebook() {
    document.getElementById("coverModal").style.display = "flex";
}

function selectCover(src) {
    selectedCover = src;

    document.querySelectorAll(".cover-grid img")
        .forEach(img => img.classList.remove("selected"));

    event.target.classList.add("selected");
}

function closeModal() {
    document.getElementById("coverModal").style.display = "none";
    selectedCover = "";
}

function createNotebook() {
    const name = document.getElementById("nbNameInput").value;
    if (!name || !selectedCover) return;
    notebooks.push({
        id: Date.now(),
        name,
        cover: selectedCover,
        pages: []
    });
    localStorage.setItem("notebooks", JSON.stringify(notebooks));
    closeModal();
    render();
}

function openNotebook(id) {
    localStorage.setItem("currentNotebook", id);
    window.location = "pages.html";
}

function deleteNotebook(id) {
    if (confirm("Are you sure you want to delete this notebook?")) {
        notebooks = notebooks.filter(nb => nb.id !== id);
        localStorage.setItem("notebooks", JSON.stringify(notebooks));
        render();
    }
}



render();