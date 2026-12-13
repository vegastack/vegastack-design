#!/usr/bin/env node
// Install a pinned CI tool binary, verified by SHA-256 on every use, into a cache directory and
// put it on the job's PATH (30-10-2026). Replaces `sigstore/cosign-installer`, which downloaded and
// bootstrap-verified cosign on every run (2.5–6 min, twice per deploy).
//
//   node tooling/trusted-tool.mjs <cosign|actionlint|zizmor> [--dir <cache dir>]
//
// The cache defaults to /trusted-tools (a host volume only credentialed workflows mount) and falls
// back to $RUNNER_TEMP. A cached file whose hash does not match is replaced, never trusted.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// Per architecture: the AWS Spot runners are arm64 (vsk-linux-arm64*), the office runners x64.
// Every hash is the publisher's own (cosign_checksums.txt, actionlint's checksums file, zizmor's
// release asset digest).
const TOOLS = {
  cosign: {
    version: "v2.5.2",
    x64: {
      url: "https://github.com/sigstore/cosign/releases/download/v2.5.2/cosign-linux-amd64",
      sha256:
        "bcfeae05557a9f313ee4392d2f335d0ff69ebbfd232019e3736fb04999fe1734",
    },
    arm64: {
      url: "https://github.com/sigstore/cosign/releases/download/v2.5.2/cosign-linux-arm64",
      sha256:
        "2cbcea1873ad76274c3f241ef175d204654e3aac3e73e6ec4504e5227015cb0a",
    },
  },
  actionlint: {
    version: "1.7.12",
    member: "actionlint",
    x64: {
      url: "https://github.com/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_amd64.tar.gz",
      sha256:
        "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8",
    },
    arm64: {
      url: "https://github.com/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_arm64.tar.gz",
      sha256:
        "325e971b6ba9bfa504672e29be93c24981eeb1c07576d730e9f7c8805afff0c6",
    },
  },
  zizmor: {
    version: "1.31.1",
    member: "zizmor",
    x64: {
      url: "https://github.com/zizmorcore/zizmor/releases/download/v1.31.1/zizmor-x86_64-unknown-linux-gnu.tar.gz",
      sha256:
        "d185f726bdaf92df78273217dfdd24ebcd6b0ef48cf3ce776ff5762b6e138c99",
    },
    arm64: {
      url: "https://github.com/zizmorcore/zizmor/releases/download/v1.31.1/zizmor-aarch64-unknown-linux-gnu.tar.gz",
      sha256:
        "37eebbd5762a44f262d94875431b14a6d2402991e90a685113ea97b8b41be833",
    },
  },
};

const name = process.argv[2];
const tool = TOOLS[name];
if (!tool) {
  console.error(
    `trusted-tool: unknown tool ${name}; expected ${Object.keys(TOOLS).join(" | ")}`,
  );
  process.exit(2);
}
const pinned = process.platform === "linux" ? tool[process.arch] : undefined;
if (!pinned) {
  console.error(
    `trusted-tool: pinned binaries are linux-x64 and linux-arm64 only (this is ${process.platform}-${process.arch})`,
  );
  process.exit(2);
}
const dirArg = process.argv.indexOf("--dir");
const base =
  dirArg > 0
    ? process.argv[dirArg + 1]
    : existsSync("/trusted-tools")
      ? "/trusted-tools"
      : (process.env.RUNNER_TEMP ?? "/tmp");
const dir = join(base, `${name}-${tool.version}-${process.arch}`);
const download = join(dir, `download-${pinned.sha256.slice(0, 12)}`);
const sha256 = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");

mkdirSync(dir, { recursive: true });
if (!existsSync(download) || sha256(download) !== pinned.sha256) {
  // The runners' uplink drops connections under load: retry with backoff before failing the job.
  let bytes;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(pinned.url, {
        redirect: "follow",
        signal: AbortSignal.timeout(120_000),
      });
      if (!response.ok)
        throw new Error(`${pinned.url}: HTTP ${response.status}`);
      bytes = Buffer.from(await response.arrayBuffer());
      break;
    } catch (error) {
      if (attempt >= 5) throw error;
      console.error(
        `trusted-tool: ${name} download failed (${error.message}); retry ${attempt}/4`,
      );
      await new Promise((resolve) => setTimeout(resolve, attempt * 10_000));
    }
  }
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== pinned.sha256)
    throw new Error(
      `${name}: checksum mismatch (${actual} != ${pinned.sha256})`,
    );
  writeFileSync(`${download}.part-${process.pid}`, bytes);
  renameSync(`${download}.part-${process.pid}`, download);
}
// Rebuild the binary from the verified download every run, then rename it into place: a rename is
// atomic, so a concurrent job still executing the old copy is never handed a half-written file.
const binary = join(dir, name);
const staging = join(dir, `.staging-${process.pid}`);
mkdirSync(staging, { recursive: true });
if (tool.member) {
  execFileSync("tar", ["-xzf", download, "-C", staging, tool.member]);
} else {
  writeFileSync(join(staging, name), readFileSync(download));
}
chmodSync(join(staging, name), 0o755);
renameSync(join(staging, name), binary);
rmSync(staging, { recursive: true, force: true });
if (process.env.GITHUB_PATH)
  appendFileSync(process.env.GITHUB_PATH, `${dir}\n`);
console.error(
  `✓ trusted-tool: ${name} ${tool.version} (sha256 verified) at ${binary}`,
);
// stdout carries only the verified binary's path, for callers that execute it directly.
console.log(binary);
