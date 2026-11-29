import { app } from "./app";

export default {
  hostname: "0.0.0.0",
  port: Number(process.env.PORT ?? 3333),
  fetch: app.fetch,
};