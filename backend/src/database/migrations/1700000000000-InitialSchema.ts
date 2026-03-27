import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL PRIMARY KEY,
        "email" VARCHAR(255) NOT NULL UNIQUE,
        "username" VARCHAR(50) NOT NULL UNIQUE,
        "password_hash" VARCHAR(255) NOT NULL,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_users_email" ON "users" ("email")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_users_username" ON "users" ("username")
    `);

    // Create links table
    await queryRunner.query(`
      CREATE TABLE "links" (
        "id" SERIAL PRIMARY KEY,
        "user_id" INTEGER,
        "long_url" TEXT NOT NULL,
        "short_code" VARCHAR(20) NOT NULL UNIQUE,
        "custom_alias" VARCHAR(50),
        "clicks" INTEGER DEFAULT 0,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "fk_links_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_links_short_code" ON "links" ("short_code")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_links_custom_alias" ON "links" ("custom_alias") WHERE "custom_alias" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_links_user_id" ON "links" ("user_id")
    `);

    // Create link_stats table
    await queryRunner.query(`
      CREATE TABLE "link_stats" (
        "id" SERIAL PRIMARY KEY,
        "link_id" INTEGER NOT NULL,
        "user_id" INTEGER,
        "clicked_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "ip_address" VARCHAR(45),
        CONSTRAINT "fk_link_stats_link" FOREIGN KEY ("link_id") REFERENCES "links"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_link_stats_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_link_stats_link_id" ON "link_stats" ("link_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_link_stats_clicked_at" ON "link_stats" ("clicked_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "link_stats"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "links"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
