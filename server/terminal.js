import { profile } from "./profile.js";
import { locations, techStack, socials } from "./portfolio.js";

const projects = locations.work.children;
const about = locations.about.children.find((item) => item.fileType === "txt");
const skills = techStack.map(({ category, items }) =>
  category.padEnd(24) + items.join(", ")
).join("\n");
const contact = "Email       " + profile.email + "\n" + socials.map(({ text, link }) => text.padEnd(12) + link).join("\n");
const resume = locations.resume.children[0].href;

// Only these public documents exist in the shell. No host paths are resolved.
const files = new Map([
  ["/about.txt", about.description.join("\n\n")],
  ["/skills.txt", skills],
  ["/contact.txt", contact],
  ["/resume.txt", "Run resume to open " + resume],
]);
for (const project of projects) {
  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const summary = project.children.find((item) => item.fileType === "txt");
  files.set("/projects/" + slug + ".txt", [project.name, ...summary.description].join("\n\n"));
}
const directories = new Set(["/", "/projects"]);
const paths = [...directories, ...files.keys()].filter(path => path !== "/").sort();

const help = [
  "Browse     ls [-la] [path]   cd [path]   pwd   cat <file> ...",
  "Portfolio  about   projects   skills   contact   resume",
  "Explore    slack   world   sql   dashboard   books   now   tour\nSession    whoami   date   echo   history   clear   exit   help",
  "Keys       Tab completes a name, ↑/↓ recall commands, Ctrl+L clears",
  "Try        cd projects   then   ls   then   cat cust<Tab>",
].join("\n");

const commands = [
  "help", "ls", "cd", "pwd", "cat", "whoami", "date", "echo", "sudo",
  "slack", "world", "sql", "dashboard", "books", "now", "tour", "skills", "projects", "contact", "about", "resume", "history", "clear", "exit",
];

export function welcome() {
  return { skills, commands, paths: paths.map(p => directories.has(p) ? p + "/" : p) };
}

function resolve(cwd, input) {
  const path = input.replace(/^~(?=\/|$)/, "/");
  const parts = path.startsWith("/") ? [] : cwd.split("/").filter(Boolean);
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return "/" + parts.join("/");
}

function list(path, flags) {
  const prefix = path === "/" ? "/" : path + "/";
  const names = directories.has(path)
    ? paths.filter(p => p.startsWith(prefix) && !p.slice(prefix.length).includes("/"))
    : [path];
  if (flags.includes("a") && directories.has(path)) names.unshift(".", "..");
  return names.map(name => {
    const folder = !files.has(name);
    const label = name.split("/").pop() + (folder ? "/" : "");
    if (!flags.includes("l")) return label;
    const bytes = folder ? "-" : new TextEncoder().encode(files.get(name)).length;
    return (folder ? "dr-xr-xr-x" : "-r--r--r--") + "  rito  " + String(bytes).padStart(5) + "  " + label;
  }).join("\n");
}

export function runCommand(line, cwd = "/") {
  if (!directories.has(cwd)) return { cwd: "/", error: "Unknown directory. Returned to /." };
  const [cmd, ...args] = line.trim().split(/\s+/);
  const ok = output => ({ cwd, output });
  const fail = message => ({ cwd, error: cmd + ": " + message });
  const missing = name => fail(name + ": No such file or directory");

  switch (cmd) {
    case "help": return ok(help);
    case "pwd": return ok(cwd);
    case "whoami": return ok("guest");
    case "sql": case "dashboard": case "books": case "now": case "tour":
      return { ...ok("Opening " + cmd), action: cmd };
    case "sudoji": return ok("Politeness score 100%. Permissions unchanged.");
    case "correlation": return ok("I stopped wearing my lucky socks. Revenue fell. The dashboard has questions.");
    case "matrix": return ok("You take the blue pill, you wake up in Excel. You take the red pill, it’s still Excel.");
    case "coffee": return ok("       (  )\n        )(\n      ┌────┐_\n      │    │ )\n      └────┘\n  One coffee for the curious analyst.");
    case "date": return ok(new Date().toUTCString());
    case "echo": return ok(args.join(" "));
    case "arcade": return {...ok("Loading Data Snake…"), action:"arcade"};
    case "slack": case "world": return {...ok("Opening " + cmd), action:cmd};
    case "sudo":
      if(args.join(" ") === "hire rito") return {...ok("Offer pending. Opening the human resources department of one."),action:"contact"};
      if (args.join(" ") === "coffee") return ok("Permission granted. Double espresso deployed to production. ☕☕");
      return fail("guest is not in the sudoers file. This portfolio is read-only.");
    case "skills": return ok(skills);
    case "about": return ok(files.get("/about.txt"));
    case "contact": return ok(contact);
    case "projects": return ok(projects.map(p => p.name).join("\n"));
    case "resume": return { ...ok("Opening Resume.pdf"), action: "resume" };
    case "cd": {
      if (args.length > 1) return fail("too many arguments");
      const path = resolve(cwd, args[0] || "/");
      if (files.has(path)) return fail(args[0] + ": Not a directory");
      return directories.has(path) ? { cwd: path, output: "" } : missing(args[0]);
    }
    case "ls": {
      const flags = args.filter(a => a.startsWith("-"));
      const targets = args.filter(a => !a.startsWith("-"));
      if (flags.some(f => !/^-[al]+$/.test(f)) || targets.length > 1) {
        return fail("usage: ls [-la] [path]");
      }
      const path = resolve(cwd, targets[0] || ".");
      if (!directories.has(path) && !files.has(path)) return missing(targets[0]);
      return ok(list(path, flags.join("")));
    }
    case "cat": {
      if (!args.length) return fail("provide a file name");
      const output = [];
      for (const name of args) {
        const path = resolve(cwd, name);
        if (directories.has(path)) return fail(name + ": Is a directory");
        if (!files.has(path)) return missing(name);
        output.push(files.get(path));
      }
      return ok(output.join("\n"));
    }
    default: return fail("command not found. Type help for supported commands.");
  }
}
