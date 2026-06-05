let notebooks = JSON.parse(localStorage.getItem("notebooks"));
let currentId = localStorage.getItem("currentNotebook");
let notebook = notebooks.find(n => n.id == currentId);

let currentPageIndex = 0;

if (notebook.pages.length === 0) {
    notebook.pages.push({ content: "", style: "plain" });
}

const editor = document.getElementById("editor");
const thumbs = document.getElementById("thumbs");

function loadPage(index) {
    editor.classList.add("turn");

    setTimeout(() => {
        currentPageIndex = index;
        let page = notebook.pages[index];
        editor.innerHTML = page.content;
        editor.className = page.style || "plain";

if (page.template) {
    editor.style.backgroundImage = `url(${page.template})`;
    editor.style.backgroundSize = "cover";
} else {
    editor.style.backgroundImage = "";
}

        editor.classList.remove("turn");

        updatePageIndicator();   // 👈 ADD THIS
    }, 300);
}


function renderThumbs() {
    thumbs.innerHTML = "";
    notebook.pages.forEach((p, i) => {
        let div = document.createElement("div");
        div.className = "thumb";
        div.innerHTML = p.content || "Blank Page";
        div.onclick = () => loadPage(i);
        thumbs.appendChild(div);
    });
}

function addPage() {
    document.getElementById("pageTemplateModal").style.display = "flex";
}

function closePageModal() {
    document.getElementById("pageTemplateModal").style.display = "none";
}

function addPageWithStyle(style) {
    notebook.pages.push({
        content: "",
        style: style,
        template: null
    });

    closePageModal();
    loadPage(notebook.pages.length - 1);
    renderThumbs();
    updatePageIndicator();
}

function addPageWithTemplate(src) {
    notebook.pages.push({
        content: "",
        style: "template",
        template: src
    });

    closePageModal();
    loadPage(notebook.pages.length - 1);
    renderThumbs();
    updatePageIndicator();
}


function format(cmd) {
    document.execCommand(cmd);
}

function setFontSize(size) {
    document.execCommand("fontSize", false, size);
}

function setColor(color) {
    document.execCommand("foreColor", false, color);
}

function setFontFamily(family) {
    editor.classList.remove("sans","serif","handwritten");
    editor.classList.add(family);
}

function highlightColor(color) {
    document.execCommand("hiliteColor", false, color);
}

// 1. Data arrays directly from index.html
const emojis = ["😀","😂","😍","🥰","😎","🤩","🥳","🤔","🔥","✨","🌟","💡","✅","📌","🎨","✍️","📖","❤️"];
const stickers = ["🚀", "⭐", "🍀", "💎", "🍦", "🎨", "👑", "🎯", "🦋"];

// 2. Modified toggle to build the grid offline
function toggleEmojiPicker() {
    const picker = document.getElementById("emojiPicker");
    const grid = document.getElementById("emojiGrid");

    if (grid.innerHTML === "") {
        // Combine emojis and stickers into one view
        [...emojis, ...stickers].forEach(item => {
            const el = document.createElement('div');
            el.innerText = item;
            el.style.cursor = "pointer";
            el.style.textAlign = "center";
            el.style.transition = "transform 0.2s";
            
            // Hover effect
            el.onmouseover = () => el.style.transform = "scale(1.3)";
            el.onmouseout = () => el.style.transform = "scale(1)";

            // USE MOUSEDOWN to prevent losing the text selection/cursor
            el.onmousedown = (event) => {
                event.preventDefault(); 
                insertEmoji(item);
                picker.style.display = "none"; 
            };
            grid.appendChild(el);
        });
    }

    picker.style.display = (picker.style.display === "block") ? "none" : "block";
}

// 3. Reliable insertion at cursor
function insertEmoji(emoji) {
    const editor = document.getElementById('editor');
    
    const container = document.createElement('div');
    container.className = 'floating-element';
    container.style.left = '50px'; // Default starting position
    container.style.top = '50px';
    container.innerHTML = emoji;
    
    makeDraggable(container);
    editor.appendChild(container);
    saveCurrentData();
}

function makeDraggable(el) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    
    el.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        if (e.target.contentEditable === "true" && e.shiftKey === false) return; 
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }
    function elementDrag(e) {
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        el.style.top = (el.offsetTop - pos2) + "px";
        el.style.left = (el.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
        saveCurrentData();
    }
}

function addFloatingText() {
    const editor = document.getElementById('editor');
    
    const box = document.createElement('div');
    box.className = 'floating-element textbox';
    box.contentEditable = true;
    box.style.left = '100px';
    box.style.top = '100px';
    box.innerText = 'Type here...';
    
    // Remove placeholder on focus
    box.onfocus = () => { if(box.innerText === 'Type here...') box.innerText = ''; };
    
    makeDraggable(box);
    editor.appendChild(box);
    saveCurrentData();
}

function saveCurrentData() {
    let page = notebook.pages[currentPageIndex];
    page.content = document.getElementById("editor").innerHTML;
    localStorage.setItem("notebooks", JSON.stringify(notebooks));
    renderThumbs();
}

function addEmoji(e) {
    document.execCommand("insertText", false, e);
}

function setPageStyle(style) {
    editor.className = style;
    notebook.pages[currentPageIndex].style = style;
}

async function exportPDF() {
    // 1. Check if libraries are loaded
    if (!window.jspdf || !window.html2canvas) {
        alert("Libraries are still loading. Please wait a moment.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const notebookName = document.getElementById("nbName").innerText || "Notebook";
    const editorElement = document.getElementById("editor");

    // Store the original page index to return later
    const originalPageIndex = currentPageIndex;

    // 2. Loop through every page in the notebook
    for (let i = 0; i < notebook.pages.length; i++) {
        // Load page content into the editor
        let page = notebook.pages[i];
        editorElement.innerHTML = page.content;
        editorElement.className = page.style || "plain";
        
        if (page.template) {
            editorElement.style.backgroundImage = `url(${page.template})`;
            editorElement.style.backgroundSize = "cover";
        } else {
            editorElement.style.backgroundImage = "";
        }

        // 3. Capture the editor as an image
        const canvas = await html2canvas(editorElement, {
            scale: 2, // Higher quality
            useCORS: true, 
            logging: false,
            backgroundColor: "#ffffff" // Ensures a solid background
        });

        const imgData = canvas.toDataURL('image/png');

        // 4. Add to PDF (A4 dimensions: 210 x 297mm)
        if (i !== 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
    }

    // 5. Reset to the original page view
    loadPage(originalPageIndex);
    
    // 6. Save the file
    pdf.save(notebookName + ".pdf");
}

setInterval(() => {
    let page = notebook.pages[currentPageIndex];
    page.content = editor.innerHTML;
    localStorage.setItem("notebooks", JSON.stringify(notebooks));
    renderThumbs();
}, 1500);

function deletePage() {

    if (!confirm("Delete this page?")) return;

    // Remove current page
    notebook.pages.splice(currentPageIndex, 1);

    // If no pages left, create a blank one
    if (notebook.pages.length === 0) {
        notebook.pages.push({
            content: "",
            style: "plain"
        });
        currentPageIndex = 0;
    } else {
        currentPageIndex = Math.max(0, currentPageIndex - 1);
    }

    // Save to localStorage
    localStorage.setItem("notebooks", JSON.stringify(notebooks));

    // Reload UI properly
    loadPage(currentPageIndex);
    renderThumbs();
    updatePageIndicator();

}

function updatePageIndicator() {
    const pageInfo = document.getElementById("pageInfo");
    pageInfo.textContent = "Page " + (currentPageIndex + 1) + " of " + notebook.pages.length;

    document.getElementById("prevBtn").disabled = currentPageIndex === 0;
    document.getElementById("nextBtn").disabled = currentPageIndex === notebook.pages.length - 1;
}


function nextPage() {
    if (currentPageIndex < notebook.pages.length - 1) {
        loadPage(currentPageIndex + 1);
    }
}

function prevPage() {
    if (currentPageIndex > 0) {
        loadPage(currentPageIndex - 1);
    }
}

function goBack(){
    window.location.href = "index.html";
}

// This existing function in your pages.js handles the new buttons automatically
function format(cmd) {
    document.execCommand(cmd);
}

loadPage(0);
renderThumbs();