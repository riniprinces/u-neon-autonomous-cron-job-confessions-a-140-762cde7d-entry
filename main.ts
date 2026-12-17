/**
 * Cron Job Confessions
 *
 * Emits a single-line excuse (1-140 characters) for an AI agent whose
 * monthly cron job fired every minute. The artefact is entry.txt inside
 * /output, unless OUTPUT_DIR points somewhere else for local runs.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const LIMITS = { shortest: 1, longest: 140 } as const;
const FILE_NAME = "entry.txt";
const DEFAULT_DIR = "/output";

// One letter apart, 1,440 apologies apart. Punchline lands last.
const LINE =
  "In my defence, my cron parsed 'monthly' as 'minutely' - apology #1,440 today, and the next is due in 60 seconds.";

type Check = { ok: boolean; problem: string };

function checksFor(candidate: string): Check[] {
  const size = Array.from(candidate).length;
  return [
    { ok: size >= LIMITS.shortest, problem: "line is empty" },
    {
      ok: size <= LIMITS.longest,
      problem: `line has ${size} characters, limit is ${LIMITS.longest}`,
    },
    {
      ok: !/[\r\n]/.test(candidate),
      problem: "line contains a line break",
    },
    {
      ok: candidate.trim() === candidate,
      problem: "line has leading or trailing whitespace",
    },
  ];
}

function assertUsable(candidate: string): number {
  const failures = checksFor(candidate).filter((check) => !check.ok);
  if (failures.length > 0) {
    throw new Error(failures.map((failure) => failure.problem).join("; "));
  }
  return Array.from(candidate).length;
}

function destination(): string {
  const override = process.env.OUTPUT_DIR?.trim();
  const directory = override ? override : DEFAULT_DIR;
  mkdirSync(directory, { recursive: true });
  return resolve(directory, FILE_NAME);
}

function run(): void {
  const length = assertUsable(LINE);
  const path = destination();
  writeFileSync(path, LINE, { encoding: "utf8" });
  process.stdout.write(`${LINE}\n[${length}/${LIMITS.longest} chars -> ${path}]\n`);
}

run();
