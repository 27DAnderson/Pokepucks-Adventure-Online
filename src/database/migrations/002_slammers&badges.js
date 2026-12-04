/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
    await knex.schema.createTable('slammers', (table) => {
        table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
        table.string('slammer_name', 64).notNullable();
        table.primary(['user_id', 'slammer_name']);    
    });

    await knex.schema.createTable('badges', (table) => {
        table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
        table.string('badge_name', 64).notNullable();
        table.primary(['user_id', 'badge_name']);    
    });
}

/**
 * @param {import('knex').Knex} knex
 */

export async function down(knex) {
    await knex.schema.dropTableIfExists('badges');
    await knex.schema.dropTableIfExists('slammers');
}