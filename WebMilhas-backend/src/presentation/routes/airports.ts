import { Router, Request, Response } from "express";
import {
  searchAirports,
  searchAirlines,
  getAirportByCode,
  popularAirportCodes,
  airports,
} from "../../infrastructure/airportsData";

const router = Router();

router.get("/search", (req: Request, res: Response) => {
  const q = (req.query.q as string)?.trim() ?? "";
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const results = searchAirports(q, limit);
  return res.json({ airports: results });
});

router.get("/airlines/search", (req: Request, res: Response) => {
  const q = (req.query.q as string)?.trim() ?? "";
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const results = searchAirlines(q, limit);
  return res.json({ airlines: results });
});

router.get("/popular", (_req, res: Response) => {
  const list = airports.filter((a) => popularAirportCodes.includes(a.code));
  return res.json({ airports: list });
});

router.get("/:code", (req, res: Response) => {
  const airport = getAirportByCode(req.params.code);
  if (!airport) {
    return res.status(404).json({ message: "Aeroporto não encontrado" });
  }
  return res.json(airport);
});

export default router;
