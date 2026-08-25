const id = window.location.pathname.split("/").pop();

fetch("/api/employee/" + id)
    .then(response => response.json())
    .then(employee => {

        document.getElementById("id").innerHTML = employee.id;
        document.getElementById("emp_name").innerHTML = employee.emp_name;
        document.getElementById("email").innerHTML = employee.email;
        document.getElementById("phone").innerHTML = employee.phone;
        document.getElementById("department").innerHTML = employee.department;
        document.getElementById("salary").innerHTML = employee.salary;

    })
    .catch(error => {
        console.log(error);
    });