import { assert, describe, it } from "@effect/vitest";

import {
  mergePlatformUpdateManifests,
  parsePlatformUpdateManifest,
  serializePlatformUpdateManifest,
} from "./merge-update-manifests.ts";

describe("merge-update-manifests", () => {
  it("chooses the latest release instant across different UTC offsets", () => {
    const primary = {
      version: "0.0.4",
      releaseDate: "2026-03-07T12:00:00+02:00",
      files: [{ url: "primary.zip", sha512: "primary-hash", size: 12 }],
      extras: {},
    };
    const secondary = {
      ...primary,
      releaseDate: "2026-03-07T10:30:00Z",
      files: [{ url: "secondary.zip", sha512: "secondary-hash", size: 24 }],
    };
    assert.equal(
      mergePlatformUpdateManifests("mac", primary, secondary).releaseDate,
      secondary.releaseDate,
    );
    assert.throws(
      () => mergePlatformUpdateManifests("mac", { ...primary, releaseDate: "invalid" }, secondary),
      /releaseDate must be a valid timestamp/,
    );
  });

  it.each(["0", "9007199254740993"])("rejects invalid artifact size %s", (size) => {
    assert.throws(
      () =>
        parsePlatformUpdateManifest(
          "mac",
          `version: 0.0.4
files:
  - url: T3-Code-0.0.4-arm64.zip
    sha512: fixture-hash
    size: ${size}
releaseDate: '2026-03-07T10:32:14.587Z'
`,
          "latest-mac.yml",
        ),
      /file size must be a positive safe integer/,
    );
  });

  it.each([
    ["''", "fixture-hash"],
    ["fixture.zip", "'   '"],
  ])("rejects blank artifact metadata (%s, %s)", (url, sha512) => {
    assert.throws(
      () =>
        parsePlatformUpdateManifest(
          "mac",
          `version: 0.0.4
files:
  - url: ${url}
    sha512: ${sha512}
    size: 1
releaseDate: '2026-03-07T10:32:14.587Z'
`,
          "latest-mac.yml",
        ),
      /incomplete file entry/,
    );
  });

  it("rejects an artifact outside the files list", () => {
    assert.throws(
      () =>
        parsePlatformUpdateManifest(
          "mac",
          `version: 0.0.4
  - url: fixture.zip
    sha512: fixture-hash
    size: 1
releaseDate: '2026-03-07T10:32:14.587Z'
`,
          "latest-mac.yml",
        ),
      /file entry outside the files list/,
    );
  });

  it("merges arm64 and x64 macOS update manifests into one multi-arch manifest", () => {
    const arm64 = parsePlatformUpdateManifest(
      "mac",
      `version: 0.0.4
files:
  - url: T3-Code-0.0.4-arm64.zip
    sha512: arm64zip
    size: 125621344
  - url: T3-Code-0.0.4-arm64.dmg
    sha512: arm64dmg
    size: 131754935
path: T3-Code-0.0.4-arm64.zip
sha512: arm64zip
releaseDate: '2026-03-07T10:32:14.587Z'
`,
      "latest-mac.yml",
    );

    const x64 = parsePlatformUpdateManifest(
      "mac",
      `version: 0.0.4
files:
  - url: T3-Code-0.0.4-x64.zip
    sha512: x64zip
    size: 132000112
  - url: T3-Code-0.0.4-x64.dmg
    sha512: x64dmg
    size: 138148807
path: T3-Code-0.0.4-x64.zip
sha512: x64zip
releaseDate: '2026-03-07T10:36:07.540Z'
`,
      "latest-mac-x64.yml",
    );

    const merged = mergePlatformUpdateManifests("mac", arm64, x64);

    assert.equal(merged.version, "0.0.4");
    assert.equal(merged.releaseDate, "2026-03-07T10:36:07.540Z");
    assert.deepStrictEqual(
      merged.files.map((file) => file.url),
      [
        "T3-Code-0.0.4-arm64.zip",
        "T3-Code-0.0.4-arm64.dmg",
        "T3-Code-0.0.4-x64.zip",
        "T3-Code-0.0.4-x64.dmg",
      ],
    );

    const serialized = serializePlatformUpdateManifest("mac", merged);
    assert.ok(!serialized.includes("path:"));
    assert.equal((serialized.match(/- url:/g) ?? []).length, 4);
  });

  it("rejects mismatched manifest versions", () => {
    const primary = parsePlatformUpdateManifest(
      "win",
      `version: 0.0.4
files:
  - url: T3-Code-0.0.4-arm64.exe
    sha512: arm64exe
    size: 1
releaseDate: '2026-03-07T10:32:14.587Z'
`,
      "latest-win-arm64.yml",
    );

    const secondary = parsePlatformUpdateManifest(
      "win",
      `version: 0.0.5
files:
  - url: T3-Code-0.0.5-x64.exe
    sha512: x64exe
    size: 1
releaseDate: '2026-03-07T10:36:07.540Z'
`,
      "latest-win-x64.yml",
    );

    assert.throws(
      () => mergePlatformUpdateManifests("win", primary, secondary),
      /different versions/,
    );
  });

  it("keeps artifact paths and hashes as quoted YAML strings", () => {
    const manifest = parsePlatformUpdateManifest(
      "mac",
      `version: '1.0'
files:
  - url: 'T3''s build #1.zip'
    sha512: '01234567'
    size: 1
releaseDate: '2026-03-07T10:36:07.540Z'
`,
      "latest-mac.yml",
    );

    const serialized = serializePlatformUpdateManifest("mac", manifest);
    assert.match(serialized, /^  - url: 'T3''s build #1\.zip'$/m);
    assert.match(serialized, /^    sha512: '01234567'$/m);
    assert.deepEqual(
      parsePlatformUpdateManifest("mac", serialized, "latest-mac.yml").files,
      manifest.files,
    );
  });
});
