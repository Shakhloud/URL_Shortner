import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { LinkStats } from './link-stats.entity';

@Entity('links')
@Index('idx_links_short_code', ['shortCode'], { unique: true })
@Index('idx_links_custom_alias', ['customAlias'], { unique: true, where: '"customAlias" IS NOT NULL' })
@Index('idx_links_user_id', ['userId'])
export class Link {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id: number;

  @Column({ name: 'user_id', type: 'integer', nullable: true })
  userId: number | null;

  @Column({ name: 'long_url', type: 'text' })
  longUrl: string;

  @Column({ name: 'short_code', type: 'varchar', length: 20, unique: true })
  shortCode: string;

  @Column({ name: 'custom_alias', type: 'varchar', length: 50, nullable: true, unique: true })
  customAlias: string | null;

  @Column({ type: 'integer', default: 0 })
  clicks: number;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.links, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @OneToMany(() => LinkStats, (stats) => stats.link)
  stats: LinkStats[];
}
