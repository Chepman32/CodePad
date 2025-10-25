import { Model, Q } from '@nozbe/watermelondb';
import { field, date, readonly, children } from '@nozbe/watermelondb/decorators';

export default class WorkspaceModel extends Model {
  static table = 'workspaces';
  static associations = {
    files: { type: 'has_many' as const, foreignKey: 'workspace_id' },
    commits: { type: 'has_many' as const, foreignKey: 'workspace_id' },
  };

  @field('title') title!: string;
  @field('description') description?: string;
  @field('offline') offline!: boolean;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('files') files: any;
  @children('commits') commits: any;
}
