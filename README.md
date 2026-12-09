# Linux from Basics to Professional

A practical Linux command reference written from a Linux Administrator I → Linux Administrator II perspective, with a separate specialization section for authorized security testing.

## Main reference

[Open the course index](./Linux-Administration-Reference.md) · [Live website](https://linux-administration-reference.vercel.app/) · [Development roadmap](./ROADMAP.md)

## Interactive learning tool

[Sudoers Rule Explorer](./tools/sudoers-rule-explorer.html) accompanies [Security & Access → sudo](./content/security-access.md#sudo). Open the downloaded HTML locally or serve the repository with a static HTTP server; the GitHub file viewer does not execute the interactive page. It is a learning aid, not a policy validator.

## Foundations learning path

Eight modules now cover lab conventions, Linux system model, Bash fundamentals, navigation/file operations, text processing, users/groups/permissions, processes/resources and a cumulative incident-triage capstone. Begin at the [course index](./Linux-Administration-Reference.md), use a disposable Linux VM with a non-root account, and attempt independent tasks before consulting answer keys. Professional administration now includes ten modules covering service lifecycle, scheduling, networking, storage, packages, access, logging, recovery, troubleshooting and a cumulative capstone. The separate security specialization track now contains 16 expanded specialist lessons, a shared assessment overview and a cumulative evidence capstone. Practice is scoped to synthetic fixtures and approved isolated environments; real platform-specific verification is not implied.

## Coverage

The reference covers:

- Navigation, file operations, search, copy, synchronization, and archives.
- Text processing for logs and configuration files.
- Users, groups, ownership, and permissions.
- Process inspection, signals, and resource triage.
- `systemd` services, unit discovery, and journal logs.
- Network addresses, routes, sockets, connectivity, and DNS.
- Disks, filesystems, mounts, and storage troubleshooting.
- Debian/Ubuntu package management.
- SSH, sudo, and firewall fundamentals.
- Fast troubleshooting workflows.
- Security-testing specializations including web, mobile, cloud, containers, wireless, internal network, reverse engineering, and reporting.

## How to use it

The document is organized by task. For each command, it aims to explain:

- What the command does.
- When it is useful.
- A practical example.
- Operational context where relevant.

Treat examples as templates. Check command syntax, options, and system-specific behavior against the local manual pages and distribution documentation.

## Safety

Some examples perform network reconnaissance, access-control changes, file operations, or security testing. Confirm authorization and operational scope before running them. Never copy sample credentials or target values into a production environment without review.

## Website deployment

The website is generated from the course index and independent Markdown files in `content/`, ordered by `content/manifest.json`, using `node build.mjs` (Node.js, no third-party dependencies). Shared styling is in `site/styles.css`. Each module generates an independent `dist/sections/<id>.html` page. Serve `dist/` with a static HTTP server after building. The build also publishes the integrated Sudoers Rule Explorer. Deploy only `dist/` using the included Vercel configuration.

## Project format

This repository is intentionally document-first. The primary deliverable is a modular Markdown reference; the companion browser tool is self-contained and requires no package installation or application backend.

## License and permissions

This repository is **proprietary; all rights reserved**. You may view it where access is granted. For a public repository, GitHub's Terms of Service permit users to view and fork it on GitHub. Those platform permissions do not grant a general right to reuse, modify, redistribute, sublicense, or commercially exploit the original material outside GitHub.

Obtain prior, express, written permission from the copyright holder before any such use beyond the rights GitHub grants. Sending a request is not approval; wait for written authorization. See [LICENSE](./LICENSE) for the full scope, exclusions, permission-request route, and treatment of earlier license grants.

**Third-party material:** This notice covers only original material that the repository owner owns or is authorized to license. Third-party software, images, fonts, trademarks, curricula, standards, datasets, contributions, and other external content remain subject to their respective rights and terms. This repository does not relicense them.

**Reference boundary:** The previous CC BY 4.0 notice cannot be retroactively withdrawn for copies and versions already distributed under that license. See the `PREVIOUS LICENSES` section of [LICENSE](./LICENSE).


## Assessment center (Phase 6)

[Open the live assessment center](https://linux-administration-reference.vercel.app/sections/assessments.html). Every lesson includes two scenario-based checks; three cumulative reviews add six items each. The bank is maintained in `content/assessments.json`, validated during build. Latest scores are local browser data, not certification. Practical capstones retain their existing independent rubrics. With JavaScript disabled, answers remain readable in native disclosure controls.
