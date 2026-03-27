import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

export interface CreateUserData {
  email: string;
  passwordHash: string;
  username: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(data: CreateUserData): Promise<User> {
    return this.usersRepository.createUser(data);
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findByUsername(username);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  async update(id: number, data: Partial<CreateUserData>): Promise<User | null> {
    return this.usersRepository.updateUser(id, data);
  }

  async delete(id: number): Promise<boolean> {
    return this.usersRepository.deleteUser(id);
  }
}
