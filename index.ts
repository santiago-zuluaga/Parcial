import express from "express";
import axios from "axios";

type Team = {
  id: number;
  name: string;
  city: string;
  titles: number;
};

/*
express → para crear la API REST.

axios → para el cliente que hará las llamadas HTTP.

Team → define la estructura de cada equipo de baloncesto.
*/

// Array inicial de equipos
let teams: Team[] = [
  { id: 1, name: "Lakers", city: "Los Angeles", titles: 17 },
  { id: 2, name: "Celtics", city: "Boston", titles: 17 },
];

// Crear servidor Express
const app = express();
app.use(express.json()); // Para poder leer JSON en el body

// Arrancar servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

/*
teams → array que almacenará todos los equipos en memoria.

app.use(express.json()) → permite que Express lea JSON enviado en POST.

app.listen(PORT) → arranca el servidor en el puerto 3000.
*/

// GET /teams → Listar todos los equipos
app.get("/teams", (req, res) => {
  res.json(teams);
});

// GET /teams/:id → Mostrar un equipo por su ID
app.get("/teams/:id", (req, res) => {
  const id = Number(req.params.id);
  const team = teams.find(t => t.id === id);
  if (!team) {
    return res.status(404).json({ message: "Equipo no encontrado" });
  }
  res.json(team);
});

// POST /teams → Crear un nuevo equipo
app.post("/teams", (req, res) => {
  const { name, city, titles } = req.body;
  const newTeam: Team = {
    id: Date.now(), // Genera un ID único simple
    name,
    city,
    titles
  };
  teams.push(newTeam);
  res.status(201).json(newTeam);
});

// DELETE /teams/:id → Eliminar un equipo
app.delete("/teams/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = teams.findIndex(t => t.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Equipo no encontrado" });
  }
  const deletedTeam = teams.splice(index, 1)[0];
  res.json(deletedTeam);
});

/*
GET /teams → devuelve todo el array teams.

GET /teams/:id → busca por ID; si no existe devuelve 404.

POST /teams → recibe name, city y titles en el body, genera ID único y lo agrega al array.

DELETE /teams/:id → busca por ID y elimina el equipo; si no existe devuelve 404.
*/

// Función para probar la API
async function testApi() {
  await new Promise(resolve => setTimeout(resolve, 1000)); // espera 1 segundo

  console.log("===== LISTA INICIAL DE EQUIPOS =====");
  let response = await axios.get<Team[]>("http://localhost:3000/teams");
  console.log(response.data);

  console.log("===== CREANDO NUEVO EQUIPO =====");
  const newTeam = { name: "Bulls", city: "Chicago", titles: 6 };
  let postResponse = await axios.post<Team>("http://localhost:3000/teams", newTeam);

  console.log("===== LISTA DESPUÉS DE AGREGAR =====");
  response = await axios.get<Team[]>("http://localhost:3000/teams");
  console.log(response.data);

  console.log("===== ELIMINANDO NUEVO EQUIPO =====");
  const newId = response.data.find(t => t.name === "Bulls")?.id;
  if (newId) {
    await axios.delete(`http://localhost:3000/teams/${newId}`);
  }

  console.log("===== LISTA FINAL =====");
  response = await axios.get<Team[]>("http://localhost:3000/teams");
  console.log(response.data);
}

// Llamamos a la función para probar la API
testApi();

/*
Qué hace cada parte:
1.  Espera 1 segundo para asegurar que el servidor está corriendo.
2.  Obtiene todos los equipos (GET /teams) y los muestra.
3.  Crea un nuevo equipo (POST /teams).
4.  Vuelve a listar los equipos para confirmar que el nuevo equipo fue agregado.
5.  Elimina ese equipo (DELETE /teams/:id).
6.  Lista los equipos finales para confirmar la eliminación.
*/