import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.post(api.enrollment.check.path, async (req, res) => {
    try {
      const input = api.enrollment.check.input.parse(req.body);
      const { decision } = await storage.checkEnrollmentPolicy(input);
      return res.status(200).json(decision);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join(".") || undefined,
        });
      }
      throw err;
    }
  });

  app.get(api.enrollment.requests.list.path, async (_req, res) => {
    const items = await storage.listEnrollmentRequests();
    res.json(items);
  });

  app.post(api.enrollment.requests.create.path, async (req, res) => {
    try {
      const input = api.enrollment.requests.create.input.parse(req.body);
      // Save as-is (expects gpa_x100 already)
      const { saved } = await storage.saveEnrollmentRequest(input);
      return res.status(201).json(saved);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join(".") || undefined,
        });
      }
      throw err;
    }
  });

  await seedDatabase();

  return httpServer;
}

export async function seedDatabase(): Promise<void> {
  const existing = await storage.listEnrollmentRequests();
  if (existing.length > 0) return;

  await storage.checkEnrollmentPolicy({
    studentName: "Jordan Lee",
    gpa: 3.4,
    creditsRequested: 15,
  });

  await storage.checkEnrollmentPolicy({
    studentName: "Avery Patel",
    gpa: 1.8,
    creditsRequested: 12,
  });

  await storage.checkEnrollmentPolicy({
    studentName: "Morgan Rivera",
    gpa: 2.6,
    creditsRequested: 21,
  });

  await storage.checkEnrollmentPolicy({
    studentName: "Casey Nguyen",
    gpa: 1.9,
    creditsRequested: 19,
  });

  await storage.checkEnrollmentPolicy({
    studentName: "Sam Chen",
    gpa: 2.0,
    creditsRequested: 18,
  });
}
