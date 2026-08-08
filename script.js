/* =========================================
   TASKFLOW
   Task Management Application
========================================= */


/* =========================================
   DOM ELEMENTS
========================================= */

const taskForm =
    document.getElementById("taskForm");

const taskInput =
    document.getElementById("taskInput");

const taskList =
    document.getElementById("taskList");

const emptyState =
    document.getElementById("emptyState");

const emptyTitle =
    document.getElementById("emptyTitle");

const emptyDescription =
    document.getElementById("emptyDescription");

const errorMessage =
    document.getElementById("errorMessage");

const totalTasks =
    document.getElementById("totalTasks");

const activeTasks =
    document.getElementById("activeTasks");

const completedTasks =
    document.getElementById("completedTasks");

const sidebarTotal =
    document.getElementById("sidebarTotal");

const sidebarActive =
    document.getElementById("sidebarActive");

const sidebarCompleted =
    document.getElementById("sidebarCompleted");

const progressPercent =
    document.getElementById("progressPercent");

const progressBar =
    document.getElementById("progressBar");

const progressText =
    document.getElementById("progressText");

const currentDate =
    document.getElementById("currentDate");

const greeting =
    document.getElementById("greeting");

const taskDescription =
    document.getElementById("taskDescription");

const clearCompleted =
    document.getElementById("clearCompleted");

const filterButtons =
    document.querySelectorAll(".filter-btn");

const navItems =
    document.querySelectorAll(".nav-item");


/* EDIT MODAL */

const editModal =
    document.getElementById("editModal");

const editInput =
    document.getElementById("editInput");

const closeModal =
    document.getElementById("closeModal");

const cancelEdit =
    document.getElementById("cancelEdit");

const saveEdit =
    document.getElementById("saveEdit");


/* =========================================
   APPLICATION STATE
========================================= */

let tasks =
    JSON.parse(
        localStorage.getItem("taskflowTasks")
    ) || [];

let currentFilter = "all";

let editingTaskId = null;


/* =========================================
   DATE & GREETING
========================================= */

function initializeDate() {

    const now = new Date();

    currentDate.textContent =
        now.toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );


    const hour =
        now.getHours();


    if (hour < 12) {

        greeting.textContent =
            "Good morning";

    }

    else if (hour < 18) {

        greeting.textContent =
            "Good afternoon";

    }

    else {

        greeting.textContent =
            "Good evening";

    }
}

initializeDate();


/* =========================================
   LOCAL STORAGE
========================================= */

function saveTasks() {

    localStorage.setItem(
        "taskflowTasks",
        JSON.stringify(tasks)
    );
}


/* =========================================
   CREATE UNIQUE ID
========================================= */

function createId() {

    return Date.now().toString(36)
        +
        Math.random()
            .toString(36)
            .substring(2, 8);
}


/* =========================================
   ADD TASK
========================================= */

taskForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const text =
            taskInput.value.trim();


        /* VALIDATION */

        if (!text) {

            errorMessage.textContent =
                "Please enter a task before adding it.";

            taskInput.focus();

            return;
        }


        if (text.length > 200) {

            errorMessage.textContent =
                "Task cannot contain more than 200 characters.";

            return;
        }


        /* CREATE TASK */

        const task = {

            id: createId(),

            text: text,

            completed: false,

            createdAt:
                new Date().toISOString()

        };


        /* ADD TO ARRAY */

        tasks.unshift(task);


        /* SAVE */

        saveTasks();


        /* RESET */

        taskInput.value = "";

        errorMessage.textContent = "";


        /* REFRESH */

        renderTasks();

        updateStatistics();

        taskInput.focus();

    }
);


/* =========================================
   RENDER TASKS
========================================= */

function renderTasks() {

    taskList.innerHTML = "";


    const filteredTasks =
        getFilteredTasks();


    if (filteredTasks.length === 0) {

        showEmptyState();

    }

    else {

        emptyState.classList.add("hidden");


        filteredTasks.forEach(
            function (task) {

                taskList.appendChild(
                    createTaskElement(task)
                );

            }
        );

    }


    updateTaskDescription();

}


/* =========================================
   FILTER TASKS
========================================= */

function getFilteredTasks() {

    if (currentFilter === "active") {

        return tasks.filter(
            function (task) {
                return !task.completed;
            }
        );

    }


    if (currentFilter === "completed") {

        return tasks.filter(
            function (task) {
                return task.completed;
            }
        );

    }


    return tasks;
}


/* =========================================
   CREATE TASK ELEMENT
========================================= */

function createTaskElement(task) {

    const article =
        document.createElement("article");

    article.className =
        "task-item";


    if (task.completed) {

        article.classList.add(
            "completed"
        );

    }


    /* CHECKBOX */

    const checkbox =
        document.createElement("input");

    checkbox.type =
        "checkbox";

    checkbox.className =
        "task-checkbox";

    checkbox.checked =
        task.completed;

    checkbox.setAttribute(
        "aria-label",
        "Complete task"
    );


    checkbox.addEventListener(
        "change",
        function () {

            toggleTask(task.id);

        }
    );


    /* CONTENT */

    const content =
        document.createElement("div");

    content.className =
        "task-content";


    const text =
        document.createElement("span");

    text.className =
        "task-text";

    text.textContent =
        task.text;


    const meta =
        document.createElement("small");

    meta.className =
        "task-meta";

    meta.textContent =
        task.completed
            ? "Completed"
            : "Added " + formatDate(task.createdAt);


    content.appendChild(text);

    content.appendChild(meta);


    /* ACTIONS */

    const actions =
        document.createElement("div");

    actions.className =
        "task-actions";


    /* EDIT */

    const editButton =
        document.createElement("button");

    editButton.className =
        "action-btn edit-btn";

    editButton.innerHTML =
        "✎";

    editButton.title =
        "Edit task";

    editButton.setAttribute(
        "aria-label",
        "Edit task"
    );


    editButton.addEventListener(
        "click",
        function () {

            openEditModal(task);

        }
    );


    /* DELETE */

    const deleteButton =
        document.createElement("button");

    deleteButton.className =
        "action-btn delete-btn";

    deleteButton.innerHTML =
        "🗑";

    deleteButton.title =
        "Delete task";

    deleteButton.setAttribute(
        "aria-label",
        "Delete task"
    );


    deleteButton.addEventListener(
        "click",
        function () {

            deleteTask(task.id);

        }
    );


    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    /* BUILD */

    article.appendChild(checkbox);

    article.appendChild(content);

    article.appendChild(actions);


    return article;
}


/* =========================================
   TOGGLE COMPLETE
========================================= */

function toggleTask(id) {

    tasks =
        tasks.map(
            function (task) {

                if (task.id === id) {

                    return {
                        ...task,
                        completed:
                            !task.completed
                    };

                }

                return task;

            }
        );


    saveTasks();

    renderTasks();

    updateStatistics();
}


/* =========================================
   DELETE TASK
========================================= */

function deleteTask(id) {

    const task =
        tasks.find(
            function (item) {
                return item.id === id;
            }
        );


    if (!task) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${task.text}"?`
        );


    if (!confirmed) {
        return;
    }


    tasks =
        tasks.filter(
            function (item) {
                return item.id !== id;
            }
        );


    saveTasks();

    renderTasks();

    updateStatistics();
}


/* =========================================
   EDIT MODAL
========================================= */

function openEditModal(task) {

    editingTaskId =
        task.id;

    editInput.value =
        task.text;

    editModal.classList.remove(
        "hidden"
    );


    setTimeout(
        function () {

            editInput.focus();

            editInput.select();

        },
        50
    );
}


function closeEditModal() {

    editingTaskId =
        null;

    editInput.value =
        "";

    editModal.classList.add(
        "hidden"
    );
}


closeModal.addEventListener(
    "click",
    closeEditModal
);


cancelEdit.addEventListener(
    "click",
    closeEditModal
);


/* =========================================
   SAVE EDIT
========================================= */

saveEdit.addEventListener(
    "click",
    function () {

        const updatedText =
            editInput.value.trim();


        if (!updatedText) {

            alert(
                "Task cannot be empty."
            );

            editInput.focus();

            return;
        }


        if (updatedText.length > 200) {

            alert(
                "Task cannot exceed 200 characters."
            );

            return;
        }


        tasks =
            tasks.map(
                function (task) {

                    if (
                        task.id === editingTaskId
                    ) {

                        return {
                            ...task,
                            text: updatedText
                        };

                    }

                    return task;

                }
            );


        saveTasks();

        renderTasks();

        updateStatistics();

        closeEditModal();

    }
);


/* =========================================
   EDIT KEYBOARD SHORTCUTS
========================================= */

editInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            saveEdit.click();

        }

        if (event.key === "Escape") {

            closeEditModal();

        }

    }
);


/* =========================================
   CLOSE MODAL OUTSIDE
========================================= */

editModal.addEventListener(
    "click",
    function (event) {

        if (
            event.target === editModal
        ) {

            closeEditModal();

        }

    }
);


/* =========================================
   FILTER BUTTONS
========================================= */

function setFilter(filter) {

    currentFilter =
        filter;


    /* TOP FILTERS */

    filterButtons.forEach(
        function (button) {

            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );

        }
    );


    /* SIDEBAR */

    navItems.forEach(
        function (item) {

            item.classList.toggle(
                "active",
                item.dataset.filter === filter
            );

        }
    );


    renderTasks();
}


filterButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                setFilter(
                    button.dataset.filter
                );

            }
        );

    }
);


navItems.forEach(
    function (item) {

        item.addEventListener(
            "click",
            function () {

                setFilter(
                    item.dataset.filter
                );

            }
        );

    }
);


/* =========================================
   CLEAR COMPLETED
========================================= */

clearCompleted.addEventListener(
    "click",
    function () {

        const completed =
            tasks.filter(
                function (task) {
                    return task.completed;
                }
            );


        if (completed.length === 0) {

            alert(
                "There are no completed tasks to clear."
            );

            return;
        }


        const confirmed =
            confirm(
                `Clear ${completed.length} completed task(s)?`
            );


        if (!confirmed) {
            return;
        }


        tasks =
            tasks.filter(
                function (task) {
                    return !task.completed;
                }
            );


        saveTasks();

        renderTasks();

        updateStatistics();

    }
);


/* =========================================
   UPDATE STATISTICS
========================================= */

function updateStatistics() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(
            function (task) {
                return task.completed;
            }
        ).length;


    const active =
        total - completed;


    let percentage = 0;


    if (total > 0) {

        percentage =
            Math.round(
                (completed / total) * 100
            );

    }


    /* DASHBOARD */

    totalTasks.textContent =
        total;

    activeTasks.textContent =
        active;

    completedTasks.textContent =
        completed;


    /* SIDEBAR */

    sidebarTotal.textContent =
        total;

    sidebarActive.textContent =
        active;

    sidebarCompleted.textContent =
        completed;


    /* PRODUCTIVITY */

    progressPercent.textContent =
        percentage + "%";

    progressBar.style.width =
        percentage + "%";


    if (total === 0) {

        progressText.textContent =
            "Start completing tasks to track your progress.";

    }

    else if (percentage === 100) {

        progressText.textContent =
            "Amazing! All tasks are completed.";

    }

    else if (percentage >= 70) {

        progressText.textContent =
            "Great progress! Keep going.";

    }

    else {

        progressText.textContent =
            "Keep working through your task list.";

    }

}


/* =========================================
   EMPTY STATE
========================================= */

function showEmptyState() {

    emptyState.classList.remove(
        "hidden"
    );


    if (
        currentFilter === "active"
    ) {

        emptyTitle.textContent =
            "No active tasks";

        emptyDescription.textContent =
            "Everything is completed. Great work!";

    }

    else if (
        currentFilter === "completed"
    ) {

        emptyTitle.textContent =
            "Nothing completed yet";

        emptyDescription.textContent =
            "Complete a task and it will appear here.";

    }

    else {

        emptyTitle.textContent =
            "Your task list is empty";

        emptyDescription.textContent =
            "Add a task above and start getting things done.";

    }

}


/* =========================================
   TASK DESCRIPTION
========================================= */

function updateTaskDescription() {

    if (
        currentFilter === "active"
    ) {

        taskDescription.textContent =
            "Tasks that still need your attention.";

    }

    else if (
        currentFilter === "completed"
    ) {

        taskDescription.textContent =
            "Tasks you have successfully completed.";

    }

    else {

        taskDescription.textContent =
            "All your tasks in one place.";

    }

}


/* =========================================
   FORMAT DATE
========================================= */

function formatDate(dateString) {

    const date =
        new Date(dateString);


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* =========================================
   INITIALIZE
========================================= */

renderTasks();

updateStatistics();
