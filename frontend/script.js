// Change this to your backend URL after deployment
const BASE_URL = "http://127.0.0.1:8000";

// Switch between tabs
function switchTab(tabId) {
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.classList.remove("active");
    });

    document.querySelectorAll(".tab-button").forEach(btn => {
        btn.classList.remove("active");
    });

    document.getElementById(tabId).classList.add("active");
    event.target.classList.add("active");

    if (tabId === "history") {
        loadHistory();
    }
}

// Generate quiz from backend API
async function generateQuiz() {
    const url = document.getElementById("wikiUrl").value;
    const loading = document.getElementById("loading");
    const container = document.getElementById("quizContainer");

    if (!url) {
        alert("Please enter a Wikipedia URL.");
        return;
    }

    loading.classList.remove("hidden");
    container.innerHTML = "";

    try {
        const response = await fetch(`${BASE_URL}/generate-quiz`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();
        displayQuiz(data);
    } catch (error) {
        container.innerHTML = "<p>Error generating quiz. Check backend.</p>";
    }

    loading.classList.add("hidden");
}

// Display quiz in card layout
function displayQuiz(data) {
    const container = document.getElementById("quizContainer");

    let html = `
        <div class="quiz-card">
            <h2>${data.title}</h2>
            <p><strong>Summary:</strong> ${data.summary}</p>
            <p><strong>Related Topics:</strong> ${data.related_topics.join(", ")}</p>
        </div>
    `;

    data.quiz.forEach((q, index) => {
        html += `
            <div class="quiz-card">
                <div class="question">Q${index + 1}: ${q.question}</div>
                <div class="options">
                    <p>A. ${q.options[0]}</p>
                    <p>B. ${q.options[1]}</p>
                    <p>C. ${q.options[2]}</p>
                    <p>D. ${q.options[3]}</p>
                </div>
                <div class="meta">
                    <p><strong>Answer:</strong> ${q.answer}</p>
                    <p><strong>Difficulty:</strong> ${q.difficulty}</p>
                    <p><strong>Explanation:</strong> ${q.explanation}</p>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Load quiz history
async function loadHistory() {
    const tbody = document.getElementById("historyBody");
    tbody.innerHTML = "";

    try {
        const response = await fetch(`${BASE_URL}/history`);
        const data = await response.json();

        data.forEach(item => {
            const row = `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.title}</td>
                    <td>${item.url}</td>
                    <td>
                        <button onclick="viewDetails(${item.id})">Details</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        tbody.innerHTML = "<tr><td colspan='4'>Error loading history</td></tr>";
    }
}

// View quiz details in modal
async function viewDetails(id) {
    try {
        const response = await fetch(`${BASE_URL}/quiz/${id}`);
        const data = await response.json();

        document.getElementById("modalQuizContent").innerHTML = "";
        displayModalQuiz(data);
        document.getElementById("modal").classList.remove("hidden");
    } catch (error) {
        alert("Error fetching quiz details");
    }
}

function displayModalQuiz(data) {
    const container = document.getElementById("modalQuizContent");
    container.innerHTML = `<h2>${data.title}</h2><p>${data.summary}</p>`;
}

// Close modal
function closeModal() {
    document.getElementById("modal").classList.add("hidden");
}