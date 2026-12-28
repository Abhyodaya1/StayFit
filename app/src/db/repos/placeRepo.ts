import { getDb } from '../database';
import { GymPlace } from '../../types/models';

function mapRow(row: any): GymPlace {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    equipment: JSON.parse(row.equipment_json || '[]'),
    barWeight: Number(row.bar_weight ?? 20),
    plates: JSON.parse(row.plates_json || '{}'),
    isActive: Boolean(row.is_active),
  };
}

export const placeRepo = {
  async getAll(): Promise<GymPlace[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM places ORDER BY is_active DESC, name ASC');
    return rows.map(mapRow);
  },

  async getActive(): Promise<GymPlace | null> {
    const db = await getDb();
    const row =
      (await db.getFirstAsync('SELECT * FROM places WHERE is_active = 1 LIMIT 1')) ??
      (await db.getFirstAsync('SELECT * FROM places LIMIT 1'));
    return row ? mapRow(row) : null;
  },

  async setActive(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE places SET is_active = 0');
    await db.runAsync('UPDATE places SET is_active = 1 WHERE id = ?', [id]);
  },

  async toggleEquipment(id: string, equipment: string): Promise<string[]> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT equipment_json FROM places WHERE id = ?', [id]);
    const list: string[] = row ? JSON.parse(row.equipment_json || '[]') : [];
    const next = list.includes(equipment)
      ? list.filter((e) => e !== equipment)
      : [...list, equipment];
    await db.runAsync('UPDATE places SET equipment_json = ? WHERE id = ?', [JSON.stringify(next), id]);
    return next;
  },

  async createPlace(name: string, subtitle: string, equipment: string[]): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO places (id, name, subtitle, equipment_json, bar_weight, plates_json, is_active)
       VALUES (?, ?, ?, ?, 20, '{"20":2,"10":2,"5":2,"2.5":2,"1.25":2}', 0)`,
      [`place-${Date.now()}`, name, subtitle, JSON.stringify(equipment)]
    );
  },
};
