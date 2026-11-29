import { Controller, Get, Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.service";
import { AccessModule } from "./common/access";
import { AuthModule, Public } from "./auth/auth";
import { SchoolModule } from "./modules/school.module";
import { DailyModule } from "./modules/daily.module";
import { CommsModule } from "./modules/comms.module";

@Controller()
class HealthController {
  @Public()
  @Get("health")
  health() {
    return { ok: true, name: "Smart Bog‘cha API", time: new Date().toISOString() };
  }
}

@Module({
  imports: [PrismaModule, AccessModule, AuthModule, SchoolModule, DailyModule, CommsModule],
  controllers: [HealthController],
})
export class AppModule {}
