import assert from 'node:assert/strict';
import { createWorkspaceExport } from '../assets/js/workspace-export.js';

const exported = createWorkspaceExport({
  account: { id: 'user-123', email: 'owner@example.test', access_token: 'must-not-export' },
  state: { tasks: { '2026-12-09': [{ title: 'Review' }] } },
  vaultNotes: [{
    path: 'notes/idea.md',
    title: 'Idea',
    body: 'Private content',
    tags: ['work'],
    lesson: '',
    kind: 'notes',
    created: '2026-12-09T00:00:00Z',
    updated: '2026-12-09T00:00:00Z',
  }],
  videos: [{
    id: 'video-1',
    user_id: 'user-123',
    object_path: 'user-123/private.mp4',
    original_name: 'lesson.mp4',
    title: 'Lesson',
    rel_path: 'course/lesson.mp4',
    content_type: 'video/mp4',
    size_bytes: 1234,
    created_at: '2026-12-09T00:00:00Z',
    signedUrl: 'must-not-export',
  }],
  exportedAt: '2026-12-09T12:00:00Z',
});

assert.equal(exported.format, 'meridian-workspace-export');
assert.equal(exported.account.id, 'user-123');
assert.equal(exported.workspace.tasks['2026-12-09'][0].title, 'Review');
assert.equal(exported.vaultNotes[0].body, 'Private content');
assert.equal(exported.privateVideoMetadata[0].sizeBytes, 1234);
assert.equal(JSON.stringify(exported).includes('must-not-export'), false);
assert.equal(JSON.stringify(exported).includes('object_path'), false);
assert.throws(() => createWorkspaceExport({ account: null, state: {}, vaultNotes: [], videos: [] }));

console.log('Account workspace export serialization passed.');
