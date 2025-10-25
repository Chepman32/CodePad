import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import WorkspaceModel from './models/Workspace';
import FileModel from './models/File';
import CommitModel from './models/Commit';
import SnippetModel from './models/Snippet';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true,
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [WorkspaceModel, FileModel, CommitModel, SnippetModel],
});

export { WorkspaceModel, FileModel, CommitModel, SnippetModel };
