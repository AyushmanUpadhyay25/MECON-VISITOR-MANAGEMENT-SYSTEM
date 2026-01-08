const users = [
  { username: "admin", password: "1234", role: "admin" },
  { username: "security", password: "1234", role: "security" },
  { username: "employee", password: "1234", role: "employee" }
];

let visitors = JSON.parse(localStorage.getItem("visitors")) || [];

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;
      const role = document.getElementById("role").value;

      const user = users.find(u => u.username === username && u.password === password && u.role === role);
      if (user) {
        localStorage.setItem("loggedInUser", JSON.stringify(user)); // Save session
        if (role === "admin") window.location.href = "admin.html";
        else if (role === "security") window.location.href = "security.html";
        else if (role === "employee") window.location.href = "employee.html";
      } else {
        alert("Invalid login!");
      }
    });
  }

  const visitorForm = document.getElementById("visitorForm");
  if (visitorForm) {
    visitorForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const visitor = {
        name: document.getElementById("visitorName").value,
        contact: document.getElementById("visitorContact").value,
        purpose: document.getElementById("purpose").value,
        whomToMeet: document.getElementById("whomToMeet").value,
        visitTime: document.getElementById("visitTime").value,
        status: "Pending"
      };
      visitors.push(visitor);
      localStorage.setItem("visitors", JSON.stringify(visitors));
      document.getElementById("message").innerText = "Visitor added successfully!";
      visitorForm.reset();
    });
  }

  if (document.getElementById("visitorTable")) renderVisitorTable();
  if (document.getElementById("employeeVisitorTable")) {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (user) loadEmployeeVisitors(user.username);
  }
});

function renderVisitorTable() {
  const tbody = document.querySelector("#visitorTable tbody");
  tbody.innerHTML = "";
  visitors.forEach((v, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${v.name}</td>
      <td>${v.contact}</td>
      <td>${v.purpose}</td>
      <td>${v.whomToMeet}</td>
      <td>${v.visitTime}</td>
      <td>${v.status}</td>
      <td>
        <button class="approve-btn" onclick="updateStatus(${index}, 'Checked-in')">Check-in</button>
        <button class="deny-btn" onclick="updateStatus(${index}, 'Checked-out')">Check-out</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateStatus(index, status) {
  visitors[index].status = status;
  localStorage.setItem("visitors", JSON.stringify(visitors));
  renderVisitorTable();
}

function loadEmployeeVisitors(username) {
  let visitors = JSON.parse(localStorage.getItem("visitors")) || [];
  let tableBody = document.querySelector("#employeeVisitorTable tbody");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  visitors
    .filter(v => v.whomToMeet.toLowerCase() === username.toLowerCase())
    .forEach(v => {
      let row = `<tr>
        <td>${v.name}</td>
        <td>${v.contact}</td>
        <td>${v.purpose}</td>
        <td>${v.visitTime}</td>
        <td>${v.status}</td>
      </tr>`;
      tableBody.innerHTML += row;
    });
}

