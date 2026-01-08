from flask import Flask, render_template, request, redirect, url_for, session
import pyodbc
from datetime import datetime

app = Flask(__name__)
app.secret_key = "your_secret_key"


visitors = []


def get_db_connection():
    conn = pyodbc.connect(
        "DRIVER={ODBC Driver 17 for SQL Server};"
        "SERVER=localhost;"  
        "DATABASE=VisitorManagementDB;"
        "UID=flaskuser;"
        "PWD=Ayushman123"
    )
    return conn


@app.route("/")
def home():
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]
        role = request.form["role"]

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT Name, Username, Role FROM Users WHERE Username=? AND Password=? AND Role=?",
            (username, password, role)
        )
        user = cursor.fetchone()
        conn.close()

        if user:
            session["username"] = user.Username
            session["name"] = user.Name
            session["role"] = user.Role
            return redirect(url_for(user.Role)) 
        else:
            return "Invalid credentials. <a href='/login'>Try Again</a>"

    return render_template("login.html")

@app.route("/admin")
def admin():
    if "username" not in session or session["role"] != "admin":
        return redirect(url_for("login"))
    return render_template("admin.html", name=session["name"])


@app.route("/employee")
def employee():
    if "username" not in session or session["role"] != "employee":
        return redirect(url_for("login"))
    return render_template("employee.html", name=session["name"])


@app.route("/security")
def security():
    if "username" not in session or session["role"] != "security":
        return redirect(url_for("login"))
    return render_template("security.html", name=session["name"], visitors=visitors)


@app.route("/add_visitor", methods=["GET", "POST"])
def add_visitor():
    if "username" not in session or session["role"] not in ["admin", "employee"]:
        return redirect(url_for("login"))

    if request.method == "POST":
        visitor = {
            "id": len(visitors) + 1,
            "name": request.form["name"],
            "designation": request.form["designation"],
            "phone": request.form["phone"],
            "date": request.form["visit_date"],
            "time": request.form["visit_time"],
            "added_by": session["name"],
            "status": "Pending"
        }
        visitors.append(visitor)
        return redirect(url_for(session["role"]))

    today = datetime.today().strftime("%Y-%m-%d")
    now = datetime.now().strftime("%H:%M")
    return render_template("add_visitor.html", today=today, now=now)


@app.route("/update_status/<int:visitor_id>/<status>")
def update_status(visitor_id, status):
    if "username" not in session or session["role"] != "security":
        return redirect(url_for("login"))

    for v in visitors:
        if v["id"] == visitor_id:
            v["status"] = status
            break
    return redirect(url_for("security"))


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


if __name__ == "__main__":
    app.run(debug=True)


