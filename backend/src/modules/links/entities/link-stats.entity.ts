import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Link } from './link.entity';

@Entity('link_stats')
@Index('idx_link_stats_link_id', ['linkId'])
@Index('idx_link_stats_clicked_at', ['clickedAt'])
export class LinkStats {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id: number;

  @Column({ name: 'link_id', type: 'integer' })
  linkId: number;

  @Column({ name: 'user_id', type: 'integer', nullable: true })
  userId: number | null;

  @Column({ name: 'clicked_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  clickedAt: Date;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @ManyToOne(() => Link, (link) => link.stats)
  @JoinColumn({ name: 'link_id' })
  link: Link;

  @ManyToOne(() => User, (user) => user.linkStats, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;
}
