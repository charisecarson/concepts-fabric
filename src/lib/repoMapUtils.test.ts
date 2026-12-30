import test from 'node:test';
import assert from 'node:assert/strict';
import type { FileEntry } from '../types/fabric';
import {
  REPO_MAP_NODES,
  getFilesForNode,
  getImmediateChildrenSummary,
  searchRepoFiles,
} from './repoMapUtils';

const SAMPLE_FILES: FileEntry[] = [
  { path: 'MAP.md', folder: '(корень)', size: 2400 },
  { path: 'AGENTS.md', folder: '(корень)', size: 3100 },
  { path: 'mini/drafts/sdvg-liza/index.html', folder: 'mini', size: 15000 },
  { path: 'mini/drafts/sdvg-liza/assets/liza.webp', folder: 'mini', size: 42000 },
  { path: 'mini/drafts/krasnaya-nit/index.html', folder: 'mini', size: 18000 },
  { path: 'shared/photos/unsorted/photo-1.webp', folder: 'shared', size: 30000 },
  { path: 'medium/draft-1.html', folder: 'medium', size: 12000 },
  { path: 'mini/demos/demo-1.html', folder: 'mini', size: 14000 },
];

test('getFilesForNode returns exact root files without subdirectories', () => {
  const rootNode = REPO_MAP_NODES.find((n) => n.id === 'root')!;
  const matches = getFilesForNode(SAMPLE_FILES, rootNode);
  assert.deepEqual(
    matches.map((f) => f.path),
    ['MAP.md', 'AGENTS.md']
  );
});

test('getFilesForNode combines medium and mini/demos for medium-demos node', () => {
  const node = REPO_MAP_NODES.find((n) => n.id === 'medium-demos')!;
  const matches = getFilesForNode(SAMPLE_FILES, node);
  assert.equal(matches.length, 2);
});

test('getImmediateChildrenSummary groups nested subfolders cleanly', () => {
  const draftsNode = REPO_MAP_NODES.find((n) => n.id === 'mini-drafts')!;
  const nodeFiles = getFilesForNode(SAMPLE_FILES, draftsNode);
  const children = getImmediateChildrenSummary(nodeFiles, draftsNode.prefix);
  assert.equal(children.length, 2);
  assert.equal(children[0].name, 'krasnaya-nit/');
  assert.equal(children[1].name, 'sdvg-liza/');
  assert.equal(children[1].fileCount, 2);
  assert.equal(children[1].totalBytes, 57000);
});

test('searchRepoFiles matches case-insensitively across full paths', () => {
  const results = searchRepoFiles(SAMPLE_FILES, 'UNSORTED');
  assert.equal(results.length, 1);
  assert.equal(results[0].path, 'shared/photos/unsorted/photo-1.webp');
});
