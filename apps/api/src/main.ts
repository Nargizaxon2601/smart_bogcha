import "reflect-metadata";
import { existsSync, readFileSync } from "fs";
import { join, resolve } from "path";
import express from "express";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";

// .env faylini o‘qish (qo‘shimcha kutubxonasiz)
const envPath = resolve(__dirname, "..", ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

async function bootstrap() {
  // AppModule .env o‘qilgandan keyin yuklanadi (UPLOAD_DIR, JWT_SECRET uchun)
  const { AppModule } = await import("./app.module");
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix("api");
  // Ruxsat: .env dagi WEB_ORIGIN manzillari + shu kompyuterdagi istalgan port (localhost / 127.0.0.1)
  const allowed = (process.env.WEB_ORIGIN ?? "http://localhost:3000").split(",").map((s) => s.trim());
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  app.enableCors({
    origin: (origin: string | undefined, cb: (err: Error | null, ok?: boolean) => void) => {
      if (!origin || allowed.includes(origin) || isLocal.test(origin)) return cb(null, true);
      console.warn(`CORS: ruxsat berilmagan manzil — ${origin}. Uni .env dagi WEB_ORIGIN ga qo‘shing.`);
      return cb(null, false);
    },
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.warn("⚠  JWT_SECRET o‘rnatilmagan yoki juda qisqa — .env faylida uzun maxfiy satr yozing.");
  }

  // Internetga joylashda: eksport qilingan sayt (apps/web/out) ham shu serverdan beriladi
  const webDir = resolve(process.env.WEB_DIR ?? resolve(__dirname, "..", "..", "web", "out"));
  if (existsSync(join(webDir, "index.html"))) {
    app.use(express.static(webDir, { extensions: ["html"] }));
    app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (req.method !== "GET" || req.path.startsWith("/api")) return next();
      res.status(404).sendFile(join(webDir, "404.html"));
    });
    console.log(`Sayt fayllari: ${webDir}`);
  }

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`Smart Bog‘cha API: http://localhost:${port}/api/health`);
}

void bootstrap();
