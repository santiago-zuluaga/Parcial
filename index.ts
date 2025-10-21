import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import axios from "axios";

type LD = {
  id: number;
  filmName: string;
  rotationType: "CAV" | "CLV";
  region: string;
  lengthMinutes: number;
  videoFormat: "NTSC" | "PAL";
};

let laserDiscs: LD[] = [
  {
    id: 1,
    filmName: "Star Wars IV",
    rotationType: "CAV",
    region: "USA",
    lengthMinutes: 121,
    videoFormat: "NTSC",
  },

  {
    id: 2,
    filmName: "El viaje de chihiro",
    rotationType: "CLV",
    region: "Japan",
    lengthMinutes: 125,
    videoFormat: "PAL",
  },
];

//server

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// manejo de errores

const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    console.error(err.stack);
    res
        .status(500).send({ error: err.message });
  };

// endpoints

app.get ("/", (req: Request, res: Response) => {
  res.send("base de datos de LaserDiscs operativo");
})

app.get("/ld", (req: Request, res: Response) => {
  res
    .json(laserDiscs);
});

app.get("/ld/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const ld = laserDiscs.find((ld) => ld.id === id);
  return ld
    ? res.json(ld)
    : res.status(404).json({ message: "Equipo no encontrado" });
});

app.post("/ld", (req: Request, res: Response) => {
  try {
    const { filmName, rotationType, region, lengthMinutes, videoFormat } =
      req.body;
    const newLD: LD = {
      id: Date.now(),
      filmName,
      rotationType,
      region,
      lengthMinutes,
      videoFormat,
    };
    laserDiscs.push(newLD);
    res.status(201).json(newLD);
  } catch (err: any) {
    res
      .status(500)
      .json({ error: "Error al crear el disco", detail: err.message });
  }
});

app.delete("/ld/:id", (req: Request, res: Response) => {
    try {
    const id = Number(req.params.id);
    const index = laserDiscs.findIndex((ld) => ld.id === id);
    if (index === -1)
      return res
                .status(404).json({ message: "Disco no encontrado" });

    const deletedLD = laserDiscs.splice(index, 1)[0];
    res
        .json(deletedLD);
  } catch (err: any) {
    res
      .status(500)
      .json({ error: "Error al eliminar el disco", detail: err.message });
  }
});

// si no se encuentra la ruta
app.use((req: Request, res: Response) => {
  res
    .status(404).json({ error: "Ruta no encontrada" });
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Servidor LaserDisc en http://localhost:${port}`);
});

// Axios

async function testApi() {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  console.log(" LaserDiscs API iniciales ");
  let response = await axios.get<LD[]>("http://localhost:3000/ld");
  console.log(response.data);

  console.log("Nuevo LaserDisc");
  const nuevoDisco = {
    filmName: "Star Wars IV",
    rotationType: "CAV" as const,
    region: "UK",
    lengthMinutes: 121,
    videoFormat: "PAL" as const,
  };
  const postRes = await axios.post<LD>("http://localhost:3000/ld", nuevoDisco);
  console.log(postRes.data);

  console.log("Lista actualizada");
  response = await axios.get<LD[]>("http://localhost:3000/ld");
  console.log(response.data);

  console.log("Disco eliminado");
  const newId = response.data.find((ld) => ld.filmName === "Star Wars IV")?.id;
  if (newId) {
    await axios.delete(`http://localhost:3000/ld/${newId}`);
  }

  console.log("Lista final");
  response = await axios.get<LD[]>("http://localhost:3000/ld");
  console.log(response.data);
}

testApi();