import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(userId: string) {
    const user = await this.userModel.findById(new Types.ObjectId(userId)).exec();
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async createUser(params: { name: string; email: string; passwordHash: string }) {
    const exists = await this.findByEmail(params.email);
    if (exists) throw new ConflictException("Email already exists");

    const created = await this.userModel.create({
      name: params.name,
      email: params.email.toLowerCase(),
      passwordHash: params.passwordHash,
    });

    return created;
  }
}
