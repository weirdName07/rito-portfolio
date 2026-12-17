import test from "node:test";
import assert from "node:assert/strict";
import api from "../api/portfolio.js";
import { locations, techStack } from "../server/portfolio.js";
import { runCommand } from "../server/terminal.js";

const url = "https://example.com/api/portfolio";
const post = (body, headers = {}) => api.fetch(new Request(url, {
  method: "POST",
  headers: { "Content-Type": "application/json", ...headers },
  body,
}));
const execute = async (command, cwd) => {
  const response = await post(JSON.stringify({ command, cwd }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  return response.json();
};

test("Finder and Terminal expose the same projects and summaries", async () => {
  const finder = await (await api.fetch(new Request(url + "?view=finder"))).json();
  const projects = finder.locations.work.children;
  assert.deepEqual(projects, locations.work.children);
  const names = (await execute("ls /projects")).output.split("\n");
  assert.equal(names.length, projects.length);
  for (const file of names) {
    const { output } = await execute("cat projects/" + file);
    const project = projects.find(item => output.startsWith(item.name));
    assert.ok(project);
    assert.ok(output.includes(project.children[0].description.join("\n\n")));
  }
});

test("initial skills, cat and skills agree and completions resolve", async () => {
  const initial = await (await api.fetch(new Request(url + "?view=terminal"))).json();
  assert.equal(initial.skills, (await execute("skills")).output);
  assert.equal(initial.skills, (await execute("cat skills.txt")).output);
  for (const { items } of techStack) assert.ok(initial.skills.includes(items.join(", ")));
  for (const path of initial.paths) assert.ok((await execute("ls " + path)).output);
});

test("working directories are per request and paths stay in the virtual root", async () => {
  const { cwd } = await execute("cd projects");
  assert.equal(cwd, "/projects");
  assert.equal((await execute("pwd", cwd)).output, cwd);
  assert.equal((await execute("pwd")).output, "/");
  for (const path of ["..", "/", "~", "../../.."]) {
    assert.equal((await execute("cd " + path, cwd)).cwd, "/");
  }
  assert.equal((await execute("cat ../about.txt", cwd)).output, (await execute("about")).output);
  assert.equal((await execute("cd ./missing", cwd)).cwd, cwd);
  assert.equal((await execute("pwd", "/invalid")).cwd, "/");
});

test("guest commands can never elevate privileges or read host files", async () => {
  for (const command of ["sudo", "sudo ls", "sudo whoami"]) {
    assert.match((await execute(command)).error, /read-only/);
  }
  for (const command of ["cat ../../package.json", "cat /.env", "cat constructor", "cd __proto__", "bash", "ls ; pwd"]) {
    assert.ok((await execute(command)).error);
  }
  assert.equal((await execute("whoami")).output, "guest");
  assert.equal((await execute("echo $HOME")).output, "$HOME");
});

test("listing options, errors, portfolio shortcuts and links", () => {
  assert.match(runCommand("ls -la").output, /dr-xr-xr-x.*projects\//);
  assert.match(runCommand("ls -l").output, /-r--r--r--.*skills\.txt/);
  assert.equal(runCommand("ls -a -l").output, runCommand("ls -la").output);
  for (const command of ["cat", "cat projects", "cd skills.txt", "ls -z", "ls missing"]) {
    assert.ok(runCommand(command).error);
  }
  assert.equal(runCommand("resume").action, "resume");
  assert.match(runCommand("contact").output, /github\.com/);
  assert.equal(runCommand("cat about.txt contact.txt").output,
    runCommand("about").output + "\n" + runCommand("contact").output);
});

test("HTTP errors are bounded and do not expose internals", async () => {
  assert.equal((await api.fetch(new Request(url))).status, 400);
  const response = await api.fetch(new Request(url, { method: "DELETE" }));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, POST");
  assert.equal((await post("{}", { "content-type": "text/plain" })).status, 415);
  assert.equal((await post("x".repeat(2049))).status, 413);
  assert.equal((await post("{}", { "content-length": "2049" })).status, 413);
  for (const command of ["", " ", 1, null, {}, "ls\npwd", "x".repeat(257)]) {
    assert.equal((await post(JSON.stringify({ command }))).status, 400);
  }
  for (const invalid of ["{", "null", '{"command":"ls","cwd":[]}']) {
    assert.equal((await post(invalid)).status, 400);
  }
});
