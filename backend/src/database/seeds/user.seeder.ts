import type { EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/entities/user.entity.js';
import { Role } from '../../auth/enums/role.enum.js';

export const testAdminEmail =
  process.env.TEST_ADMIN_EMAIL ?? 'admin@thecontinental.com';
export const testUserEmail =
  process.env.TEST_USER_EMAIL ?? 'guest@thecontinental.com';
export const oliviaEmail = 'olivia.bennett@thecontinental.com';
export const noahEmail = 'noah.fischer@thecontinental.com';

type SeedUser = {
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  dateOfBirth: Date;
  phoneNumber: string;
};

export async function seedUsers(manager: EntityManager): Promise<User[]> {
  const users: SeedUser[] = [
    {
      role: Role.ADMIN,
      firstName: 'Michael',
      lastName: 'Jordan',
      email: testAdminEmail,
      password: process.env.TEST_ADMIN_PASSWORD ?? 'Admin1234',
      dateOfBirth: new Date('1963-02-17'),
      phoneNumber: '+37120000001',
    },
    {
      role: Role.USER,
      firstName: 'LeBron',
      lastName: 'James',
      email: testUserEmail,
      password: process.env.TEST_USER_PASSWORD ?? 'Guest1234',
      dateOfBirth: new Date('1984-12-30'),
      phoneNumber: '+37120000002',
    },
    {
      role: Role.USER,
      firstName: 'Olivia',
      lastName: 'Bennett',
      email: oliviaEmail,
      password: 'GuestOlivia90',
      dateOfBirth: new Date('1990-04-12'),
      phoneNumber: '+37120000003',
    },
    {
      role: Role.USER,
      firstName: 'Noah',
      lastName: 'Fischer',
      email: noahEmail,
      password: 'GuestNoah88',
      dateOfBirth: new Date('1988-09-03'),
      phoneNumber: '+37120000004',
    },
  ];

  const seeded: User[] = [];

  for (const seed of users) {
    let user = await manager.findOne(User, { where: { email: seed.email } });

    if (!user) {
      user = manager.create(User, {
        ...seed,
        password: await bcrypt.hash(seed.password, 10),
      });
    }

    seeded.push(await manager.save(user));
  }

  return seeded;
}
