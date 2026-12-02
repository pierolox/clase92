const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(express.static(path.join(__dirname, "public")));

const conexion = mysql.createPool({
  host: process.env.MYSQLHOST || "localhost",
  port: process.env.MYSQLPORT || 3306,
  database: process.env.MYSQLDATABASE || "academia",
  user: process.env.MYSQLUSER || "root",
  password: process.env.MYSQLPASSWORD || "",
  waitForConnections: true,
  connectionLimit: 5,
  allowPublicKeyRetrieval: true,
});

function alertaYRedirigir(res, mensaje, destino) {
  res.send(`
    <script>
      alert(${JSON.stringify(mensaje)});
      window.location.href = ${JSON.stringify(destino)};
    </script>
  `);
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/login", (req, res) => {
  const { usuario, password } = req.body;

  conexion.query(
    "SELECT * FROM academia WHERE usuario = ? AND password = ?",
    [usuario, password],
    (error, resultados) => {
      if (error) {
        console.error(error);
        return res.status(500).send("Error en el servidor");
      }
      if (resultados.length === 1) {
        res.redirect("/pagina.html");
      } else {
        alertaYRedirigir(res, "Usuario incorrecto", "/login.html");
      }
    }
  );
});

app.post("/envio", (req, res) => {
  const { nombres, direction, correo, comentarios } = req.body;

  conexion.query(
    "INSERT INTO datos (nombres, direction, correo, comentarios) VALUES (?, ?, ?, ?)",
    [nombres, direction, correo, comentarios],
    (error) => {
      if (error) {
        console.error(error);
        return alertaYRedirigir(res, "Problemas al enviar", "/contactos.html");
      }
      alertaYRedirigir(res, "Datos enviados correctamente", "/index.html");
    }
  );
});

app.get("/usuarios", (req, res) => {
  conexion.query("SELECT * FROM info ORDER BY nombres", (error, resultados) => {
    if (error) {
      console.error(error);
      return res.status(500).send("Error al consultar los usuarios");
    }
    res.render("usuarios", { usuarios: resultados });
  });
});

app.post("/valores", (req, res) => {
  const { dni, nombres, correo, celular } = req.body;

  conexion.query(
    "INSERT INTO info (dni, nombres, correo, celular) VALUES (?, ?, ?, ?)",
    [dni, nombres, correo, celular],
    (error) => {
      if (error) {
        console.error(error);
        if (error.code === "ER_DUP_ENTRY") {
          return alertaYRedirigir(res, "Ya existe un cliente con ese DNI", "/usuarios");
        }
        return res.status(500).send("Error al registrar");
      }
      res.redirect("/usuarios");
    }
  );
});

app.get("/editar/:dni", (req, res) => {
  conexion.query(
    "SELECT * FROM info WHERE dni = ?",
    [req.params.dni],
    (error, resultados) => {
      if (error) {
        console.error(error);
        return res.status(500).send("Error al consultar el usuario");
      }
      if (resultados.length === 0) {
        return alertaYRedirigir(res, "El cliente no existe", "/usuarios");
      }
      res.render("editar", { usuario: resultados[0] });
    }
  );
});

app.post("/actualizar", (req, res) => {
  const { dni, nombres, correo, celular } = req.body;

  conexion.query(
    "UPDATE info SET nombres = ?, correo = ?, celular = ? WHERE dni = ?",
    [nombres, correo, celular, dni],
    (error) => {
      if (error) {
        console.error(error);
        return res.status(500).send("Error al actualizar");
      }
      res.redirect("/usuarios");
    }
  );
});

app.post("/eliminar/:dni", (req, res) => {
  conexion.query(
    "DELETE FROM info WHERE dni = ?",
    [req.params.dni],
    (error) => {
      if (error) {
        console.error(error);
        return res.status(500).send("Error al eliminar");
      }
      res.redirect("/usuarios");
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor creado en el puerto " + PORT);
});