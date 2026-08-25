function filterDepartment() {

    const department = document.getElementById("department").value;

    // If All is selected
    if (department === "All") {

        fetch("/api/employees")
            .then(response => response.json())
            .then(data => displayEmployees(data));

        return;
    }

    fetch("/api/filterDepartment?department=" + department)
        .then(response => response.json())
        .then(data => displayEmployees(data))
        .catch(error => console.log(error));
}

function displayEmployees(data) {

    let rows = "";

    data.forEach((emp, index) => {

        rows += `
        <tr>
            <td>${index + 1}</td>
            <td>${emp.emp_name}</td>
            <td>${emp.email}</td>
            <td>${emp.phone}</td>
            <td>${emp.department}</td>
            <td>${emp.salary}</td>

            <td>
                <button class="action-btn view" onclick="viewEmployee(${emp.id})">View</button>

                <button class="action-btn edit" onclick="editEmployee(${emp.id})">Edit</button>

                <button class="action-btn delete" onclick="deleteEmployee(${emp.id})">Delete</button>
            </td>
        </tr>
        `;
    });

    document.getElementById("employeeTable").innerHTML = rows;
}

function editEmployee(id) {

    window.location.href = "/editEmployee/" + id;}

function deleteEmployee(id) {

    if (confirm("Are you sure you want to delete this employee?")) {

        fetch("/deleteEmployee/" + id, {

            method: "DELETE"

        })
        .then(response => response.text())
        .then(data => {

            alert(data);

            location.reload();

        })
        .catch(error => {

            console.log(error);

        });
}}
function addEmployee() {

    window.location.href = "/addEmployee";

}
function searchEmployee() {

    const search = document.getElementById("search").value.trim();

    fetch("/api/searchEmployee?name=" + encodeURIComponent(search))

        .then(response => response.json())

        .then(data => {

            let rows = "";

            data.forEach((emp, index) => {

                rows += `
                    <tr>

                        <td>${index + 1}</td>

                        <td>${emp.emp_name}</td>

                        <td>${emp.email}</td>

                        <td>${emp.phone}</td>

                        <td>${emp.department}</td>

                        <td>${emp.salary}</td>

                        <td>

                            <button
                                class="action-btn view"
                                onclick="viewEmployee(${emp.id})">
                                View
                            </button>

                            <button
                                class="action-btn edit"
                                onclick="editEmployee(${emp.id})">
                                Edit
                            </button>

                            <button
                                class="action-btn delete"
                                onclick="deleteEmployee(${emp.id})">
                                Delete
                            </button>

                        </td>

                    </tr>
                `;

            });

            document.getElementById("employeeTable").innerHTML = rows;

        })

        .catch(error => {

            console.log(error);

        });

}
function exportExcel() {

    window.location.href = "/exportExcel";

}
function viewEmployee(id) {

    window.location.href = "/employeeProfile/" + id;

}