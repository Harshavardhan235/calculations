const dataTableBody = document.querySelector("#dataTable tbody");
const saveBtn = document.getElementById("saveBtn");
let chart;

// Tab switching
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.target).classList.add("active");
    if (tab.dataset.target === "chartTab") {
      renderChart();
    }
  });
});

// Fetch and display data in table
async function loadData() {
  const res = await fetch("/api/data");
  const data = await res.json();
  dataTableBody.innerHTML = "";
  data.months.forEach((month, i) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${month}</td>
      <td><input type="number" min="0" value="${data.income[i]}"></td>
      <td><input type="number" min="0" value="${data.expenses[i]}"></td>
    `;
    dataTableBody.appendChild(row);
  });
}

// Save data to server
saveBtn.addEventListener("click", async () => {
  const months = [];
  const income = [];
  const expenses = [];
  dataTableBody.querySelectorAll("tr").forEach(row => {
    const tds = row.querySelectorAll("td");
    months.push(tds[0].textContent);
    income.push(Number(tds[1].querySelector("input").value));
    expenses.push(Number(tds[2].querySelector("input").value));
  });

  await fetch("/api/data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ months, income, expenses })
  });

  alert("Data saved!");
  renderChart(); // update chart immediately
});

// Render Chart.js bar chart
async function renderChart() {
  const res = await fetch("/api/data");
  const data = await res.json();

  if (chart) chart.destroy(); // clear old chart

  const ctx = document.getElementById("barChart").getContext("2d");
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.months,
      datasets: [
        { label: "Income", data: data.income, backgroundColor: "green" },
        { label: "Expenses", data: data.expenses, backgroundColor: "red" }
      ]
    },
    options: { responsive: true }
  });
}

// Initial load
loadData();
