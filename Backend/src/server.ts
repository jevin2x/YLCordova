import { createApp } from "./app";
import { ENV } from "./config/env";

const app = createApp();

app.listen(ENV.PORT, () => {
  console.log(`${ENV.APP_NAME} listening on http://localhost:${ENV.PORT}`);
  console.log(`Health check: http://localhost:${ENV.PORT}/api/health`);
});
