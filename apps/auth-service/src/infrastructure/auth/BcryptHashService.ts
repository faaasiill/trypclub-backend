import bcrypt from "bcrypt";
import { IHashService } from "../../application/ports/IHashService";
import { AUTH_CONFIG } from "../config/auth.config";

export class BcryptHashService implements IHashService {
  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, AUTH_CONFIG.BCRYPT_ROUNDS);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}