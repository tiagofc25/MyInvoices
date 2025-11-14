import type { Request, Response } from "express";

export const DefaultErrorHandler = async (error: unknown, _req: Request, res: Response) => {  
  res.status(500).json({
    error: error
  });
}