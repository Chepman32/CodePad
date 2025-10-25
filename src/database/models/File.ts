import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, relation } from '@nozbe/watermelondb/decorators';

export default class FileModel extends Model {
  static table = 'files';
  static associations = {
    workspaces: { type: 'belongs_to' as const, key: 'workspace_id' },
  };

  @field('workspace_id') workspaceId!: string;
  @field('name') name!: string;
  @field('path') path!: string;
  @field('content') content!: string;
  @field('language') language!: string;
  @field('size') size!: number;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('workspaces', 'workspace_id') workspace: any;
}
