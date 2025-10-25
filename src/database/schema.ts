import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'workspaces',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
        { name: 'offline', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'files',
      columns: [
        { name: 'workspace_id', type: 'string', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'path', type: 'string' },
        { name: 'content', type: 'string' },
        { name: 'language', type: 'string' },
        { name: 'size', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'commits',
      columns: [
        { name: 'workspace_id', type: 'string', isIndexed: true },
        { name: 'message', type: 'string' },
        { name: 'author', type: 'string' },
        { name: 'timestamp', type: 'number' },
        { name: 'changes', type: 'string' }, // JSON string of FileChange[]
      ],
    }),
    tableSchema({
      name: 'snippets',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'code', type: 'string' },
        { name: 'language', type: 'string' },
        { name: 'tags', type: 'string' }, // JSON string of tags[]
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
