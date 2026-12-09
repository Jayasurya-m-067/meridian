export function createWorkspaceExport({ account, state, vaultNotes, videos, exportedAt = new Date().toISOString() }) {
  if (!account?.id || !state || !Array.isArray(vaultNotes) || !Array.isArray(videos)) {
    throw new Error('Account, workspace, Vault notes, and video metadata are required for export.');
  }

  return {
    format: 'meridian-workspace-export',
    version: 1,
    exportedAt,
    account: {
      id: account.id,
      email: account.email || '',
    },
    workspace: state,
    vaultNotes: vaultNotes.map((note) => ({
      path: note.path,
      title: note.title,
      body: note.body,
      tags: note.tags,
      lesson: note.lesson,
      kind: note.kind,
      created: note.created,
      updated: note.updated,
    })),
    privateVideoMetadata: videos.map((video) => ({
      originalName: video.original_name,
      title: video.title,
      coursePath: video.rel_path,
      contentType: video.content_type,
      sizeBytes: video.size_bytes,
      createdAt: video.created_at,
    })),
  };
}
