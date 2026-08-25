// Get employee ID from URL
// Example: /editEmployee/2
const id = window.location.pathname.split("/").pop();


// ===============================
// GET EMPLOYEE DATA
// ===============================

fetch("/api/employee/" + id)
    .then(response => {

        if (!response.ok) {
            throw new Error("Employee data not found");
        }

        return response.json();
    })
    .then(emp => {

        console.log("Employee Data:", emp);

        document.getElementById("emp_name").value = emp.emp_name;
        document.getElementById("email").value = emp.email;
        document.getElementById("phone").value = emp.phone;
        document.getElementById("department").value = emp.department;
        document.getElementById("salary").value = emp.salary;

    })
    .catch(error => {

        console.error("Error:", error);

        alert("Employee data load failed");

    });


// ===============================
// UPDATE EMPLOYEE
// ===============================

document.getElementById("editForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const employeeData = {

        id: id,

        emp_name: document.getElementById("emp_name").value,

        email: document.getElementById("email").value,

        phone: document.getElementById("phone").value,

        department: document.getElementById("department").value,

        salary: document.getElementById("salary").value

    };


    console.log("Sending Data:", employeeData);


    fetch("/updateEmployee", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(employeeData)

    })

    .then(response => response.text())

    .then(data => {

        console.log("Server Response:", data);

        alert(data);

        // After successful update
        window.location.href = "/employees";

    })

    .catch(error => {

        console.error("Update Error:", error);

        alert("Employee update failed");

    });

});