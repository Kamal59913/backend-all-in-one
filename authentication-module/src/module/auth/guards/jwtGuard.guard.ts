import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { UsersService } from "src/module/users/users.service";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UsersService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req: Request = context.switchToHttp().getRequest();
    const token = req.cookies?.['auth_token'];
    if (!token) {
      console.log("No token found in cookies");
      throw new UnauthorizedException('Authentication token is missing');
    }

    try {
      const decodedUser = this.jwtService.verify(token);
      console.log("Decoded User:", decodedUser);

      if (!decodedUser || !decodedUser._id) {
        throw new UnauthorizedException('Invalid token payload');
      }

      const user = await this.userService.findById(decodedUser._id);
      if (!user) {
        console.log("User not found in DB");
        throw new UnauthorizedException('User does not exist');
      }

      (req as any).user = user;

      return true;
    } catch (err) {
      console.error("JWT Verification Error:", err.message);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
