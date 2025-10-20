import express from "express";
import axios from "axios";

type Team = {
  id: number;
  name: string;
  city: string;
  titles: number;
};

let teams: Team[] = [
  { id: 1, name: "Lakers", city: "Los Angeles", titles: 17 },
  { id: 2, name: "Celtics", city: "Boston", titles: 17 },
];

const app = express();
app.use(express.json());

// Endpoints
app.get("/teams", (req, res) => {
  res.json(teams);
});

app.get("/teams/:id", (req, res) => {
  const team = teams.find(t => t.id === Number(req.params.id));
  if (!team) return res.status(404).json({ message: "Equipo no encontrado" });
  res.json(team);
});

app.post("/teams", (req, res) => {
  const { name, city, titles } = req.body;
  const newTeam: Team = { id: Date.now(), name, city, titles };
  teams.push(newTeam);
  res.json(newTeam);
});

app.delete("/teams/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = teams.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ message: "Equipo no encontrado" });
  teams.splice(index, 1);
  res.json({ message: "Equipo eliminado" });
});

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));
