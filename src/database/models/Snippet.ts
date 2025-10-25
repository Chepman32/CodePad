import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export default class SnippetModel extends Model {
  static table = 'snippets';

  @field('title') title!: string;
  @field('code') code!: string;
  @field('language') language!: string;
  @field('tags') tagsJson!: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  get tags(): string[] {
    return JSON.parse(this.tagsJson);
  }
}
