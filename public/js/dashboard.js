fetch("/api/dashboard")
    .then(response => response.json())
    .then(data => {

        document.getElementById("totalEmp").innerHTML = data.total;

        document.getElementById("itEmp").innerHTML = data.it;

        document.getElementById("hrEmp").innerHTML = data.hr;

        document.getElementById("financeEmp").innerHTML = data.finance;

    })
    .catch(error => {

        console.log(error);

    });