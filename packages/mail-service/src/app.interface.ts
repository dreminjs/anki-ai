import { TSendVerificationMailDto } from "contracts";

export interface IAppService {
  sendMailVerification(dto: TSendVerificationMailDto): void;
}
