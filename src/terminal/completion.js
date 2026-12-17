export function complete(line, cwd, { commands, paths }) {
  const start = line.lastIndexOf(" ") + 1;
  const token = line.slice(start);
  if (!line.trim()) return [];
  let choices = commands;
  if (start) {
    const prefix = cwd === "/" ? "/" : cwd + "/";
    const absolute = token.startsWith("/");
    choices = absolute ? paths : paths.filter(p => p.startsWith(prefix)).map(p => p.slice(prefix.length));
    if (line.trimStart().startsWith("cd ")) choices = choices.filter(p => p.endsWith("/"));
  }
  return choices.filter(choice => choice.startsWith(token))
    .map(choice => line.slice(0, start) + choice);
}
