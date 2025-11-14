import type { NextFunction, Request, Response } from "express";

export const DefaultErrorHandler = async (error: any, req: Request, res: Response, next: NextFunction) => {  
  res.status(500).json({
    error: error
  });
}