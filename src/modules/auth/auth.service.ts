import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcrypt";
import { UsersService } from "../users/users.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signUp(params: { name: string; email: string; password: string }) {
    const passwordHash = await bcrypt.hash(params.password, 10);

    const user = await this.usersService.createUser({
      name: params.name,
      email: params.email,
      passwordHash,
    });

    return this.issueToken({ userId: user._id.toString(), email: user.email, name: user.name });
  }

  async signIn(params: { email: string; password: string }) {
    const user = await this.usersService.findByEmail(params.email);
    if (!user) throw new UnauthorizedException("Invalid credentials");

    const ok = await bcrypt.compare(params.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException("Invalid credentials");

    return this.issueToken({ userId: user._id.toString(), email: user.email, name: user.name });
  }

  private issueToken(user: { userId: string; email: string; name: string }) {
    const expiresIn = this.config.get<string>("JWT_EXPIRES_IN") ?? "7d";
    const accessToken = this.jwt.sign(
      { userId: user.userId, email: user.email, name: user.name, expiresIn },
    );

    return {
      accessToken,
      user,
    };
  }
}
