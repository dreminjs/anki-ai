import { Inject, Provider } from "@nestjs/common";
import { UserRepository } from "./user.repository";


const USER_REPOSITORY = "USER_REPOSITORY"

export const InjectUserRepository = () => Inject(USER_REPOSITORY)

export const userRepositoryProvider: Provider = {
  provide: USER_REPOSITORY,
  useClass: UserRepository
}
