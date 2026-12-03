// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// Reads POSTS.json from the repository and checks the list the way the bounty
// allows it to be checked without the network (the house reads every post
// from X itself before grading): 1 to 4 addresses, all of the form
// https://x.com/<handle>/status/<id>, all from the one X account
// @WenWWijaya1515, no address and no post id twice. Then it copies
// POSTS.json to the output directory and writes a short validation report
// beside it, and exits 0. A list that fails any check exits 1.
//
// The quote of a different @makefunai pool post, the play code, the post
// text and the like are checked by the house from X, not here: this program
// uses no network and no wall clock, so two runs write the same bytes.
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const COMPETITION = 'boost-x-daily-20261203-0800';
const EXPECTED_HANDLE = 'WenWWijaya1515';
const MIN_POSTS = 1;
const MAX_POSTS = 4;
const ADDRESS = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/;

interface Post {
  url: string;
  handle: string;
  statusId: string;
}

function readPosts(): Post[] {
  let text: string;
  try {
    text = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
  } catch (err) {
    throw new Error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('POSTS.json is not valid JSON');
  }
  if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must hold an object of the form {"posts": [...]}');
  }
  const posts = (data as { posts: unknown[] }).posts;
  if (posts.length < MIN_POSTS) {
    throw new Error(`POSTS.json names ${posts.length} post(s); at least ${MIN_POSTS} is required`);
  }
  if (posts.length > MAX_POSTS) {
    throw new Error(`POSTS.json names ${posts.length} posts; at most ${MAX_POSTS} are allowed`);
  }
  const seenUrls = new Set<string>();
  const seenIds = new Set<string>();
  const checked: Post[] = [];
  for (const item of posts) {
    if (typeof item !== 'string') {
      throw new Error('every entry of "posts" must be a string address');
    }
    const match = ADDRESS.exec(item);
    if (match === null) {
      throw new Error(`not a post address of the form https://x.com/<handle>/status/<id>: ${item}`);
    }
    const handle = match[2];
    const statusId = match[3];
    if (statusId.length < 18 || statusId.length > 20) {
      throw new Error(`post id looks truncated or mistyped (expected 18-20 digits): ${item}`);
    }
    if (handle.toLowerCase() !== EXPECTED_HANDLE.toLowerCase()) {
      throw new Error(`post ${item} is by @${handle}, not @${EXPECTED_HANDLE}`);
    }
    const url = `https://x.com/${handle.toLowerCase()}/status/${statusId}`;
    if (seenUrls.has(url)) {
      throw new Error(`duplicate post address: ${item}`);
    }
    if (seenIds.has(statusId)) {
      throw new Error(`duplicate post id: ${statusId}`);
    }
    seenUrls.add(url);
    seenIds.add(statusId);
    checked.push({ url, handle, statusId });
  }
  return checked;
}

function main(): void {
  const posts = readPosts();
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
  const report = {
    competition: COMPETITION,
    handle: EXPECTED_HANDLE,
    count: posts.length,
    posts: posts.map((post) => ({ url: post.url, status_id: post.statusId })),
    checks: {
      count_between_1_and_4: true,
      single_handle: true,
      no_duplicate_urls: true,
      no_duplicate_status_ids: true,
    },
    valid: true,
  };
  const reportPath = join(OUTPUT_DIR, 'validation.json');
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  chmodSync(join(OUTPUT_DIR, 'POSTS.json'), 0o644);
  chmodSync(reportPath, 0o644);
  console.log(`ok: ${posts.length} post(s) from @${EXPECTED_HANDLE}, validation written to ${OUTPUT_DIR}`);
}

try {
  main();
} catch (err) {
  console.error(`error: ${(err as Error).message}`);
  process.exit(1);
}
