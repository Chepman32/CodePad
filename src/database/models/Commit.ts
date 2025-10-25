import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, relation } from '@nozbe/watermelondb/decorators';
import { FileChange } from '@types/index';

export default class CommitModel extends Model {
  static table = 'commits';
  static associations = {
    workspaces: { type: 'belongs_to' as const, key: 'workspace_id' },
  };

  @field('workspace_id') workspaceId!: string;
  @field('message') message!: string;
  @field('author') author!: string;
  @readonly @date('timestamp') timestamp!: Date;
  @field('changes') changesJson!: string;

  @relation('workspaces', 'workspace_id') workspace: any;

  get changes(): FileChange[] {
    return JSON.parse(this.changesJson);
  }
}
