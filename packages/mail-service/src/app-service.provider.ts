import { Inject, Provider } from "@nestjs/common";
import { AppService } from "./app.service.js";

const APP_SERVICE = "APP_SERVICE"

export const InjectAppService = () => Inject(APP_SERVICE)

export const appServiceProvider: Provider = {
  useClass: AppService,
  provide: APP_SERVICE
}
