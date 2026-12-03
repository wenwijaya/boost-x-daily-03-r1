# Boost make.fun's newest posts on X

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/boost-x-daily-20261203-0800)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Entry for the make.fun bounty
[boost-x-daily-20261203-0800](https://make.fun/bounty/boost-x-daily-20261203-0800)
("Boost make.fun's newest posts on X", $100, program/v1), under the
@wenwwijaya account.

## The entry

Up to 4 posts of our own on X, each one a quote of a different one of
make.fun's newest posts on [@makefunai](https://x.com/makefunai), all from
the one public account [@WenWWijaya1515](https://x.com/WenWWijaya1515),
each in words of its own, carrying make.fun or `@makefunai` and the play
code `makefun-bonnet-solar-tomato`. The same account likes each
@makefunai post it answers, before submitting, and keeps the like until
the results are out (~18 Dec 2026).

- Bounty opens: 2026-12-03T08:00:00Z (15:00 WIB)
- Deadline: 2026-12-04T08:00:00Z (15:00 WIB 4 Dec)
- Results due: 2026-12-18T11:00:00Z
- Pool floor post: https://x.com/makefunai/status/2127714998575321542
- Score: 2 points per repost, 2 per quote, 1 per like of each post

`POSTS.json` holds the posts' addresses:

```json
{"posts": ["https://x.com/WenWWijaya1515/status/<id>"]}
```

## The program

`main.ts` (Node 22, standard library only, no network, no wall clock)
reads `POSTS.json`, checks the list locally — 1 to 4 addresses, all of
the form `https://x.com/<handle>/status/<id>`, all from the one account
@WenWWijaya1515, no address and no post id twice — then copies
`POSTS.json` to the output directory and writes a short validation
report (`validation.json`) beside it. It exits 0 on a list that passes
and 1 on one that does not.

The quote of a different @makefunai pool post, the play code, the post
text and the like are checked by the house from X itself, not by this
program. Nothing the program writes is scored: the house reads
`POSTS.json` from this repository and the posts from X.

## Run it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`out/POSTS.json` is then byte for byte this directory's `POSTS.json`,
and the command exits 0.

## Status

`POSTS.json` currently holds a placeholder (empty list): the four quote
posts are posted by hand after the bounty opens, and their addresses
are filled in before the entry is submitted. Nothing here is submitted
yet.
