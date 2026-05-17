let pmlData = [];

Papa.parse("pml_data.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function(results) {
        pmlData = results.data;
        populateFilters();
        applyFilters();
    }
});

function getGrade(item) {
    return item.PML_Grade || item.Grade || "";
}

function getEvent(item) {
    return item.Event_Name || item["Event Name"] || "";
}

function populateFilters() {
    const gradeFilter = document.getElementById("gradeFilter");
    const eventFilter = document.getElementById("eventFilter");

    const grades = [...new Set(pmlData.map(item => getGrade(item)).filter(Boolean))].sort();
    const events = [...new Set(pmlData.map(item => getEvent(item)).filter(Boolean))].sort();

    grades.forEach(grade => {
        const option = document.createElement("option");
        option.value = grade;
        option.textContent = `Grade ${grade}`;
        gradeFilter.appendChild(option);
    });

    events.forEach(eventName => {
        const option = document.createElement("option");
        option.value = eventName;
        option.textContent = eventName;
        eventFilter.appendChild(option);
    });
}

function applyFilters() {
    const searchText = document.getElementById("searchBox").value.toLowerCase();
    const selectedGrade = document.getElementById("gradeFilter").value;
    const selectedEvent = document.getElementById("eventFilter").value;

    const searchTerms = searchText
        .split(" ")
        .filter(term => term.trim() !== "");

    const filteredData = pmlData.filter(item => {
        const rowText = Object.values(item).join(" ").toLowerCase();

        const matchesSearch = searchTerms.every(term => rowText.includes(term));
        const matchesGrade = selectedGrade === "" || getGrade(item) === selectedGrade;
        const matchesEvent = selectedEvent === "" || getEvent(item) === selectedEvent;

        return matchesSearch && matchesGrade && matchesEvent;
    });

    displayResults(filteredData);
}

function displayResults(data) {
    const tbody = document.querySelector("#resultsTable tbody");
    const resultCount = document.getElementById("resultCount");

    tbody.innerHTML = "";

    resultCount.textContent = `${data.length} result(s) found`;

    data.forEach(item => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${item.Title || ""}</td>
            <td>${item.Composer || ""}</td>
            <td>${getGrade(item)}</td>
            <td>${getEvent(item)}</td>
        `;

        tbody.appendChild(tr);
    });
}

document.getElementById("searchBox").addEventListener("input", applyFilters);
document.getElementById("gradeFilter").addEventListener("change", applyFilters);
document.getElementById("eventFilter").addEventListener("change", applyFilters);

document.getElementById("resetButton").addEventListener("click", function () {
    document.getElementById("searchBox").value = "";
    document.getElementById("gradeFilter").value = "";
    document.getElementById("eventFilter").value = "";
    applyFilters();
});