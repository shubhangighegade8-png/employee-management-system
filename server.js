const express = require("express");  //it is create application
const path = require("path");
const mysql = require("mysql2");
const session = require("express-session");
const XLSX = require("xlsx");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

app.use(session({

    secret: "employee_management_secret",

    resave: false,

    saveUninitialized: false

}));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "shubh123", 
    database: "employee_db"
});

db.connect((err) => {
    if (err) {
        console.log(err);
    } else {
        console.log("Database Connected Successfully");
    }
});


function checkLogin(req, res, next) {

    if (req.session.user) {

        next();

    } else {

        res.redirect("/");

    }

}

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Templates", "login.html"));
});

app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "Templates", "register.html"));
});

app.get("/addEmployee",checkLogin, (req, res) => {
    res.sendFile(path.join(__dirname, "Templates", "addEmployee.html"));
});

app.get("/employees", checkLogin,(req, res) => {
    res.sendFile(path.join(__dirname, "Templates", "employees.html"));
});

app.get("/dashboard", checkLogin, (req, res) => {

    res.sendFile(path.join(__dirname, "Templates", "dashboard.html"));

});

app.get("/api/dashboard", (req, res) => {

    db.query("SELECT * FROM employees", (err, result) => {

        if (err) return res.status(500).send(err);

        const total = result.length;
        const it = result.filter(e => e.department === "IT").length;
        const hr = result.filter(e => e.department === "HR").length;
        const finance = result.filter(e => e.department === "Finance").length;
        res.json({
            total,
            it,
            hr,
            finance,
        });
    });

});

app.get("/editEmployee/:id", checkLogin, (req, res) => {

    res.sendFile(path.join(__dirname, "Templates", "editEmployee.html"));

});

app.get("/employeeProfile/:id", checkLogin, (req, res) => {

    res.sendFile(path.join(__dirname, "Templates", "employeeProfile.html"));

});

app.post("/register", (req, res) => {

    const { name, email, password } = req.body;

    const sql = "INSERT INTO users(name,email,password) VALUES(?,?,?)";

    db.query(sql, [name, email, password], (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Registration Failed");
        }
      res.redirect("/");

    });

});

app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(sql, [email, password], (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Login Failed");
        }

      if (result.length > 0) {

    req.session.user = {
        id: result[0].id,
        name: result[0].name,
        email: result[0].email

    };

    res.redirect("/dashboard");

        } else {
            res.send("Invalid Email or Password");

        }
    });
});

app.get("/users", (req, res) => {

    db.query("SELECT * FROM users", (err, result) => {

        if (err) {
            return res.send(err);
        }

        res.json(result);

    });

});
app.post("/addEmployee", (req, res) => {

    const { emp_name, email, phone, department, salary } = req.body;

    const sql = `
        INSERT INTO employees
        (emp_name, email, phone, department, salary)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [emp_name, email, phone, department, salary],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Employee Not Added");
            }

            res.redirect("/employees");

        }
    );

});
app.get("/api/employees", (req, res) => {

    const sql = "SELECT * FROM employees";

    db.query(sql, (err, result) => {

        if (err) {
            return res.send(err);
        }

        res.json(result);

    });

});
app.get("/api/filterDepartment", (req, res) => {

    const department = req.query.department;

    db.query(
        "SELECT * FROM employees WHERE department=?",
        [department],
        (err, result) => {
            res.json(result);
        }
    );

});
// Search Employee
app.get("/api/searchEmployee", (req, res) => {

    const search = req.query.name;

    const sql = `
        SELECT * FROM employees
        WHERE emp_name LIKE ?
        OR email LIKE ?
        OR phone LIKE ?
        OR department LIKE ?`;

    const value = "%" + search + "%";

    db.query(
        sql,
        [value, value, value, value],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    error: "Search failed"
                });
            }

            res.json(result);

        }
    );

});

app.get("/api/employee/:id", (req, res) => {

    const id = req.params.id;

    const sql = "SELECT * FROM employees WHERE id=?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.send(err);
        }

        if (result.length === 0) {
            return res.send("Employee Not Found");
        }

        res.json(result[0]);

    });

});

app.post("/updateEmployee", checkLogin,(req, res) => {

    const { id, emp_name, email, phone, department, salary } = req.body;

    const sql = `
        UPDATE employees
        SET emp_name=?, email=?, phone=?, department=?, salary=?
        WHERE id=?
    `;

    db.query(
        sql,
        [emp_name, email, phone, department, salary, id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Update Failed");
            }
             if (result.affectedRows === 0) {

                return res.send(
                    "Employee Not Found"
                );

            }

            res.send("Employee Updated Successfully");

        }
    );

});
app.delete("/deleteEmployee/:id", (req, res) => {

    const id = req.params.id;

    const sql = "DELETE FROM employees WHERE id=?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Delete Failed");
        }

        res.send("Employee Deleted Successfully");

    });

});

app.get("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.log(err);
            return res.send("Logout Failed");
        }

        res.redirect("/");

    });

});

app.get("/exportExcel", (req, res) => {

    const sql = "SELECT * FROM employees";

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Error exporting data");
        }

        // Create a new workbook
        const workbook = XLSX.utils.book_new();

        // Convert JSON data to worksheet
        const worksheet = XLSX.utils.json_to_sheet(result);

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

        // Create Excel file
        const filePath = "employees.xlsx";

        XLSX.writeFile(workbook, filePath);

        // Download file
        res.download(filePath);

    });

});

app.listen(3000, () => {
    console.log("Server Running on http://localhost:3000");
});