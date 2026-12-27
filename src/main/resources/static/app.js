
const $ = id => document.getElementById(id);

let books = [], students = [], issues = [];

const esc = s =>
    String(s ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

async function api(path, options = {}) {
    const r = await fetch("/api" + path, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    if (!r.ok) {
        let msg = "Request failed";

        try {
            const j = await r.json();
            msg = j.message || j.error || msg;
        } catch {}

        throw Error(msg);
    }

    if (r.status === 204) return null;

    return r.json();
}

function toast(msg) {
    const t = $("toast");

    t.textContent = msg;
    t.style.display = "block";

    setTimeout(() => t.style.display = "none", 3500);
}

// ===============================
// NAVIGATION
// ===============================

document.querySelectorAll("nav button").forEach(b =>
    b.onclick = () => {
        document.querySelectorAll(".view").forEach(v =>
            v.classList.add("hidden")
        );

        $(b.dataset.tab).classList.remove("hidden");
    }
);

// ===============================
// LOAD ALL DATA
// ===============================

async function loadAll() {
    try {
        [books, students, issues] = await Promise.all([
            api("/books"),
            api("/students"),
            api("/issues")
        ]);

        render();

    } catch (e) {
        toast(e.message);
    }
}

// ===============================
// RENDER
// ===============================

function render() {

    $("totalBooks").textContent =
        books.reduce((n, b) => n + (b.quantity || 0), 0);

    $("availableBooks").textContent =
        books.reduce((n, b) => n + (b.available || 0), 0);

    $("totalStudents").textContent = students.length;

    $("issuedBooks").textContent =
        issues.filter(i => i.status === "ISSUED").length;

    // BOOKS TABLE

    $("booksRows").innerHTML = books.map(b => `
        <tr>
            <td>${b.id}</td>
            <td>${esc(b.title)}</td>
            <td>${esc(b.author)}</td>
            <td>${esc(b.category)}</td>
            <td>${b.quantity}</td>
            <td>${b.available}</td>
            <td>
                <button class="action"
                    onclick="editBook(${b.id})">
                    Edit
                </button>

                <button class="action"
                    onclick="deleteBook(${b.id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    // STUDENTS TABLE

    $("studentsRows").innerHTML = students.map(s => `
        <tr>
            <td>${esc(s.studentId)}</td>
            <td>${esc(s.name)}</td>
            <td>${esc(s.email)}</td>
            <td>${esc(s.department)}</td>
        </tr>
    `).join("");

    // AVAILABLE BOOKS DROPDOWN

    $("issueBookId").innerHTML =
        '<option value="">Choose a book</option>' +
        books
            .filter(b => b.available > 0)
            .map(b => `
                <option value="${b.id}">
                    ${esc(b.title)} (${b.available} available)
                </option>
            `).join("");

    // ISSUES TABLE

    $("issuesRows").innerHTML = issues.map(i => `
        <tr>
            <td>${i.id}</td>
            <td>${esc(i.book?.title)}</td>
            <td>${esc(i.student?.studentId)}</td>
            <td>${esc(i.student?.name)}</td>
            <td>${i.issueDate}</td>
            <td>${i.dueDate}</td>
            <td>${i.status}</td>
            <td>₹${Number(i.fine || 0).toFixed(2)}</td>
            <td>
                ${i.status === "ISSUED"
                    ? `<button class="action"
                        onclick="returnBook(${i.id})">
                        Return
                       </button>`
                    : "—"
                }
            </td>
        </tr>
    `).join("");
}

// ===============================
// BOOK FORM
// ===============================

$("bookForm").onsubmit = async e => {
    e.preventDefault();

    const id = $("bookId").value;

    const body = {
        title: $("bookTitle").value.trim(),
        author: $("bookAuthor").value.trim(),
        category: $("bookCategory").value.trim(),
        quantity: Number($("bookQuantity").value)
    };

    try {
        await api(
            id ? `/books/${id}` : "/books",
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(body)
            }
        );

        e.target.reset();
        $("bookId").value = "";

        toast("Book saved");

        await loadAll();

    } catch (err) {
        toast(err.message);
    }
};

// ===============================
// EDIT BOOK
// ===============================

function editBook(id) {
    const b = books.find(x => x.id === id);

    if (!b) return;

    $("bookId").value = b.id;
    $("bookTitle").value = b.title;
    $("bookAuthor").value = b.author;
    $("bookCategory").value = b.category || "";
    $("bookQuantity").value = b.quantity;

    document.querySelector('[data-tab="books"]').click();
}

// ===============================
// DELETE BOOK
// ===============================

async function deleteBook(id) {
    if (!confirm("Delete this book?")) return;

    try {
        await api(`/books/${id}`, {
            method: "DELETE"
        });

        toast("Book deleted");

        loadAll();

    } catch (e) {
        toast(e.message);
    }
}

// ===============================
// STUDENT REGISTRATION
// ===============================

$("studentForm").onsubmit = async e => {
    e.preventDefault();

    const body = {
        studentId: $("studentId").value.trim(),
        name: $("studentName").value.trim(),
        email: $("studentEmail").value.trim(),
        department: $("studentDepartment").value.trim()
    };

    try {
        await api("/students", {
            method: "POST",
            body: JSON.stringify(body)
        });

        e.target.reset();

        toast("Student registered");

        loadAll();

    } catch (err) {
        toast(err.message);
    }
};

// ===============================
// STUDENT VERIFICATION
// ===============================

$("verifyForm").onsubmit = async e => {
    e.preventDefault();

    const sid = $("verifyStudentId").value.trim();

    try {
        const s = await api(
            `/students/verify/${encodeURIComponent(sid)}`
        );

        $("verification").className = "notice success";

        $("verification").textContent =
            `Verified: ${s.name} (${s.studentId}), ${s.department || "Department not specified"}`;

        $("issueStudentId").value = s.studentId;

        toast("Student ID verified");

    } catch (err) {
        $("verification").className = "notice error";
        $("verification").textContent = err.message;

        $("issueStudentId").value = "";

        toast(err.message);
    }
};

// ===============================
// ISSUE BOOK
// ===============================

$("issueForm").onsubmit = async e => {
    e.preventDefault();

    const body = {
        studentId: $("issueStudentId").value.trim(),
        bookId: Number($("issueBookId").value)
    };

    try {
        await api("/issues", {
            method: "POST",
            body: JSON.stringify(body)
        });

        toast("Book issued successfully. Due in 14 days.");

        e.target.reset();

        loadAll();

    } catch (err) {
        toast(err.message);
    }
};

// ===============================
// RETURN BOOK
// ===============================

async function returnBook(id) {
    try {
        const i = await api(`/issues/${id}/return`, {
            method: "POST"
        });

        toast(
            `Book returned. Fine: ₹${Number(i.fine || 0).toFixed(2)}`
        );

        loadAll();

    } catch (e) {
        toast(e.message);
    }
}

// ===============================
// INITIAL LOAD
// ===============================

loadAll();
