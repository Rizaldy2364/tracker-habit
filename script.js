// =======================================================
// HABIT TRACKER
// Part 1
// =======================================================



// =======================================================
// Mengambil Element HTML
// =======================================================

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");

const totalHabit = document.getElementById("totalHabit");
const completedHabit = document.getElementById("completedHabit");
const pendingHabit = document.getElementById("pendingHabit");

const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");

const habitCount = document.getElementById("habitCount");

const historyList = document.getElementById("historyList");

const filterButtons = document.querySelectorAll(".filter-btn");

let currentStreak = Number(localStorage.getItem("currentStreak")) || 0;
let bestStreak = Number(localStorage.getItem("bestStreak")) || 0;

// =======================================================
// Global Variable
// =======================================================

// Habit aktif
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// History
let history = JSON.parse(localStorage.getItem("history")) || [];

// Filter
let currentFilter = "all";



// =======================================================
// Utility Function
// =======================================================

// Mengambil tanggal hari ini
function getTodayKey(){

    return new Date().toISOString().split("T")[0];

}

function formatDate(date){

    return new Date(date).toLocaleDateString("id-ID",{

        weekday:"long",
        year:"numeric",
        month:"long",
        day:"numeric"

    });

}



// Simpan semua data
function saveData() {

    localStorage.setItem("habits", JSON.stringify(habits));

    localStorage.setItem("history", JSON.stringify(history));

    localStorage.setItem("currentStreak", currentStreak);

    localStorage.setItem("bestStreak", bestStreak);

}

// =======================================================
// Auto Reset Jika Hari Berganti
// =======================================================

function checkNewDay() {

    const today = getTodayKey();

    const lastDate = localStorage.getItem("lastDate");



    // Pertama kali membuka aplikasi
    if (!lastDate) {

        localStorage.setItem("lastDate", today);

        return;

    }



    // Jika tanggal sama
    if (today === lastDate) {

        return;

    }



    // ==================================
    // Simpan Habit ke History
    // ==================================

    history.unshift({

    date:lastDate,

    total:habits.length,

    completed:habits.filter(h=>h.completed).length,

    habits:habits.map(habit=>({

        title:habit.title,

        completed:habit.completed

    }))

    });

    // ==============================
    // Batasi History Maksimal 30 Hari
    // ==============================

    if (history.length > 30) {

    history.pop();

    }

    // ==================================
    // Reset Semua Habit
    // ==================================

    updateStreak();

    habits = habits.map(habit => {

        return {

            ...habit,

            completed: false

        };

    });



    // Simpan tanggal baru
    localStorage.setItem("lastDate", today);



    saveData();

    refreshUI();

}



// =======================================================
// Tambah Habit
// =======================================================

function addHabit() {

    const title = habitInput.value.trim();



    // Validasi input
    if (title === "") {

        alert("Habit tidak boleh kosong.");

        return;

    }

    const isExist = habits.some(habit => {

    return habit.title.toLowerCase() === title.toLowerCase();

    });

    if(isExist){

    alert("Habit sudah ada.");

    return;

    }

    // Object Habit Baru
    const newHabit = {

        id: Date.now(),

        title: title,

        completed: false

    };



    habits.push(newHabit);



    saveData();

    refreshUI();



    habitInput.value = "";

    habitInput.focus();

}



// =======================================================
// Event
// =======================================================

addHabitBtn.addEventListener("click", addHabit);

habitInput.addEventListener("keypress", function (event) {

    if (event.key === "Enter") {

        addHabit();

    }

});

// =======================================================
// Render Habit
// =======================================================

function renderHabit() {

    // Kosongkan daftar habit
    habitList.innerHTML = "";

    // Filter habit sesuai tombol yang dipilih
    let filteredHabits = habits;

    if (currentFilter === "completed") {
        filteredHabits = habits.filter(habit => habit.completed);
    }

    if (currentFilter === "pending") {
        filteredHabits = habits.filter(habit => !habit.completed);
    }

    // Jika belum ada habit
    if (filteredHabits.length === 0) {

        habitList.innerHTML = `
            <div class="empty">
                <h3>Belum ada habit.</h3>
                <p>Silakan tambahkan habit pertamamu.</p>
            </div>
        `;

        return;
    }

    // Membuat card habit
    filteredHabits.forEach(habit => {

        const card = document.createElement("div");
        card.className = "habit-card";

        card.innerHTML = `
        
            <div class="habit-info">

                <h3>${habit.title}</h3>

                <p>
                    Status :
                    <span class="${habit.completed ? "completed" : "pending"}">

                        ${habit.completed ? "Completed ✅" : "Pending ⏳"}

                    </span>
                </p>

            </div>

            <div class="habit-action">

                <button
                    class="complete-btn"
                    data-id="${habit.id}"
                >

                    ${habit.completed ? "Undo" : "Complete"}

                </button>

                <button
                    class="delete-btn"
                    data-id="${habit.id}"
                >

                    Delete

                </button>

            </div>

        `;

        habitList.appendChild(card);

    });

    // Pasang event ke tombol
    addHabitButtonEvent();

}

// =======================================================
// Event Tombol pada Habit
// =======================================================

function addHabitButtonEvent() {

    // Tombol Complete
    const completeButtons = document.querySelectorAll(".complete-btn");

    completeButtons.forEach(button => {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            toggleHabit(id);

        });

    });



    // Tombol Delete
    const deleteButtons = document.querySelectorAll(".delete-btn");

    deleteButtons.forEach(button => {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            deleteHabit(id);

        });

    });

}



// =======================================================
// Complete / Undo Habit
// =======================================================

function toggleHabit(id) {

    habits = habits.map(habit => {

        if (habit.id === id) {

            return {

                ...habit,

                completed: !habit.completed

            };

        }

        return habit;

    });

    saveData();

    refreshUI();

}



// =======================================================
// Delete Habit
// =======================================================

function deleteHabit(id) {

    const habit = habits.find(habit => habit.id === id);

    const confirmDelete = confirm(
        `Hapus habit "${habit.title}" ?`
    );

    if (!confirmDelete) return;

    habits = habits.filter(habit => habit.id !== id);

    saveData();

    refreshUI();

}

// =======================================================
// Update Statistik & Progress
// =======================================================

function updateSummary() {

    const total = habits.length;

    const completed = habits.filter(habit => habit.completed).length;

    const pending = total - completed;

    // Menampilkan statistik
    totalHabit.textContent = total;
    completedHabit.textContent = completed;
    pendingHabit.textContent = pending;

    habitCount.textContent = `${total} Habit`;

    // Menghitung progress
    let percentage = 0;

    if (total > 0) {

        percentage = Math.round((completed / total) * 100);

    }

    progressPercent.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";

}

// =======================================================
// Update Streak
// =======================================================

function updateStreak() {

    if (habits.length === 0) return;

    const completed = habits.filter(habit => habit.completed).length;

    // Semua habit selesai
    if (completed === habits.length) {

        currentStreak++;

        if (currentStreak > bestStreak) {

            bestStreak = currentStreak;

        }

    } else {

        currentStreak = 0;

    }

    saveData();

}

// =======================================================
// Filter Habit
// =======================================================

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        // Menghapus class active
        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        // Menambahkan class active
        this.classList.add("active");

        // Mengambil filter
        currentFilter = this.dataset.filter;

        // Render ulang
        renderHabit();

    });

});

// =======================================================
// Render History
// =======================================================

function renderHistory() {

    historyList.innerHTML = "";

    // Belum ada history
    if (history.length === 0) {

        historyList.innerHTML = `

            <div class="empty-history">

                <h3>Belum Ada History</h3>

                <p>History akan muncul ketika hari berganti.</p>

            </div>

        `;

        return;

    }



    history.forEach(day => {

        const historyCard = document.createElement("div");

        historyCard.className = "history-card";



      const habitHTML = day.habits
      .map(habit => `
                    <div class="history-item">

                        <span>${habit.title}</span>

                        <span class="status ${habit.completed ? "completed" : "pending"}">

                        ${habit.completed ? "Completed" : "Pending"}

                        </span>

                    </div>
                    `)
       .join("");

        historyCard.innerHTML = `

            <div class="history-header">

                <span class="history-date">

                    📅 ${formatDate(day.date)}

                </span>

                <span>

                    ${day.completed}/${day.total} Selesai

                </span>


            </div>

            <div class="history-list">

                ${habitHTML}

            </div>

        `;



        historyList.appendChild(historyCard);

    });

}



// =======================================================
// Update Semua Tampilan
// =======================================================

function refreshUI() {

    renderHabit();

    renderHistory();

    updateSummary();

    showStreak();

}

// =======================================================
// Menampilkan Streak
// =======================================================

function showStreak() {

    const current = document.getElementById("currentStreak");

    const best = document.getElementById("bestStreak");

    if (current) {

        current.textContent = currentStreak;

    }

    if (best) {

        best.textContent = bestStreak;

    }

}

// =======================================================
// Menjalankan Saat Pertama Dibuka
// =======================================================

checkNewDay();

refreshUI();

